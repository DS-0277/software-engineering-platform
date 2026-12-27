window.LESSONS.push({
  id: 'case-files',
  title: 'Case files',
  summary: 'Three unfamiliar data sets, three short write-ups.',
  sections: [
    {
      heading: 'How a case works',
      html: `
<p>Each case is a data set from another place. You get the owner's question, explore, and answer in three sentences:</p>
<ol><li><b>The finding</b>, with a number.</li><li><b>What it rests on</b>, and what you had to leave out.</li><li><b>What should happen next.</b></li></ol>
<p>Not more. If the first sentence doesn't answer the question, start again.</p>
`
    },
    {
      heading: 'The three owners',
      html: `
<ul><li><b>The bike rental</b> (you know it already): "Where should we put the ten new bikes?"</li><li><b>The library</b>: "Do we need more children's books, or do we only have the feeling?"</li><li><b>The café</b>: "Did the discount for own cups work?"</li></ul>
`,
      tip: 'Write your headline before you make the last chart. Then you know what the chart has to show, and leave out everything else.'
    }
  ],
  exercises: [
    {
      id: 'case-files-1',
      title: 'Case 1: ten new bikes',
      instructions: `<p>The rental asks: "Guests bring in more money per ride. At which station do we get the most guests?"</p>
<ol><li>Bars: number of rides per <code>station</code>, only for guests, largest first.</li><li>Highlight the best station.</li><li>A headline that answers the question.</li></ol>`,
      kind: 'chart',
      data: function () { return CASES.bikes().filter(function (r) { return r.minutes > 1; }); }, chart: { type: 'column', x: 'station', agg: 'count' }, show: ['type', 'x', 'agg', 'color', 'sort', 'hl', 'filter', 'title'], types: ['column', 'bar', 'line', 'pie'], filterBy: ['rider', 'weekday'],
      goals: [
      { t: 'Bars per station, only guests', f: function (s, h) { return (/column|bar/.test(h.c.type) && h.c.x === 'station' && h.f.rider && h.f.rider.join() === 'guest'); } },
      { t: 'Largest first', f: function (s, h) { return (h.c.sort === 'desc'); } },
      { t: 'The best station stands out, and it is in the headline', f: function (s, h) { return (h.hl.length === 1 && h.d.length && h.hl[0] === h.d.slice().sort((a, b) => { const k = Object.keys(a).find((z) => typeof a[z] === 'number'); return b[k] - a[k]; })[0].station && (h.c.title || '').includes(h.hl[0])); } }
    ],
      hint: 'First set the filter, then look at which station leads.',
      solution: `type bar
x station
agg count
filter rider in guest
sort desc
hl Park
title Park gets the most guests: put the new bikes there`
    },
    {
      id: 'case-files-2',
      title: 'Case 2: more children\'s books?',
      instructions: `<p>The library: "In summer the children's shelf is always empty. Is this true?"</p>
<ol><li>Lines: number of loans per <code>month</code>, one colour per <code>genre</code>.</li><li>Highlight <code>children</code>.</li><li>A headline with the months in it.</li></ol>`,
      kind: 'chart',
      data: function () { return CASES.library(); }, chart: { type: 'pie', x: 'genre', agg: 'count' }, show: ['type', 'x', 'agg', 'color', 'hl', 'unit', 'title'], types: ['pie', 'column', 'line', 'area'],
      goals: [
      { t: 'Loans per month, a line for each genre', f: function (s, h) { return (h.c.type === 'line' && h.c.x === 'month' && h.c.color === 'genre' && h.c.agg === 'count'); } },
      { t: 'The children\'s books stand out', f: function (s, h) { return (h.hl.includes('children')); } },
      { t: 'The headline names the season or the months', f: function (s, h) { return (/(summer|july|august)/i.test(h.c.title || '')); } }
    ],
      ask: [
      { q: 'What do you recommend to the library?', options: [['Nothing, children read anyway', 'In summer the shelf really is short.'], ['Buy children\'s books for the whole year', 'From September on, it is like the other genres again.'], ['Borrow or buy more children\'s books for July and August: then loans are about twice as high', 'The peak lasts two months. Another library may lend some.']], answer: 2 }
    ],
      solution: `type line
x month
agg count
color genre
hl children
title In July and August, children's books are borrowed twice as often`
    },
    {
      id: 'case-files-3',
      title: 'Case 3: the discount for your own cup',
      instructions: `<p>The café gives 40 cents off since 1 March 2026 if you bring your own cup. "Did it work?"</p>
<ol><li>Show the share of the three kinds of <code>cup</code> per <code>month</code>: columns, stacked to <b>100%</b>.</li><li>Highlight <code>own</code>.</li><li>A headline with the change in numbers: from about 8% to about 23% (average of March to June), or your own exact values.</li></ol>`,
      kind: 'chart',
      data: function () { return CASES.cafe(); }, chart: { type: 'pie', x: 'cup', agg: 'count' }, show: ['type', 'x', 'agg', 'color', 'stack', 'hl', 'title'], types: ['pie', 'column', 'line', 'area'],
      goals: [
      { t: 'Columns per month, coloured by cup', f: function (s, h) { return (/column|area/.test(h.c.type) && h.c.x === 'month' && h.c.color === 'cup' && h.c.agg === 'count'); } },
      { t: 'As shares of 100%', f: function (s, h) { return (h.c.stack === 'share'); } },
      { t: 'Own cups stand out, the headline has numbers', f: function (s, h) { return (h.hl.includes('own') && /\d/.test(h.c.title || '')); } }
    ],
      ask: [
      { q: 'What can\'t be said with this data?', options: [['In which month it began', 'March, exactly with the discount.'], ['That more people bring their own cup', 'That can be seen clearly.'], ['Whether the café earns more because of it', 'Costs aren\'t in the file. The 40 cents cost something, the saved paper cups bring something.']], answer: 2 }
    ],
      solution: `type column
x month
agg count
color cup
stack share
hl own
title Own cups: from 8% to 23% since the discount began in March`
    }
  ],
  quiz: [
    { q: 'What belongs in the first sentence of a write-up?', options: ['The method', 'The finding, with a number', 'The number of rows', 'Thanks to the owner'], answer: 1, explain: 'Whoever reads only this sentence should know the answer.' },
    { q: 'You left out 66 rides. Where do you say it?', options: ['Nowhere, it only confuses', 'In the write-up, with the reason', 'Only if somebody asks', 'In the title'], answer: 1, explain: '"Without 66 rides of 0 or 1 minutes from a broken dock."' },
    { q: 'The café asks whether the discount pays off. The data has no costs. You ...', options: ['estimate them and say nothing', 'say what the data shows, and what is missing for the rest', 'refuse the job', 'take the costs of another café'], answer: 1, explain: 'Half an answer that is marked as such is worth more than a whole one that is invented.' }
  ],
  project:
  {
    id: 'case-files-p',
    title: 'Your fourth case',
    instructions: `<p>Find a data set of your own: the steps on your phone, your spending of the last month, the open data page of your town. Spend one hour on it with the plan of this chapter.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is it, and what is one row?', placeholder: '...', rows: 4 }, { label: 'The strangest thing I found', placeholder: '...', rows: 4 }, { label: 'My finding in one sentence, with a number', placeholder: '...', rows: 4 }, { label: 'What I left out, and what would come next', placeholder: '...', rows: 4 }],
    checklist: ['The grain is one sentence', 'The strange thing was checked: the world or the recording?', 'The finding has a number, a period and a comparison', 'Somebody else could repeat it from my notes'],
    model: `<p><b>What.</b> Steps from my phone, one row per day, 1 January to 30 June: 181 rows.</p>
<p><b>The strangest thing.</b> On 14 days there are fewer than 500 steps. All of them are Sundays or days on which I had left the phone at home: the recording, not the world.</p>
<p><b>Finding.</b> Without these days I walk 7,900 steps on working days and 5,200 at weekends, a third less.</p>
<p><b>Left out and next.</b> The 14 days, since they say nothing about walking. Next I would like to know whether it has to do with the weather. For this I need the temperatures.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
