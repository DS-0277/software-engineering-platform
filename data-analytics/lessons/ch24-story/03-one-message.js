window.LESSONS.push({
  id: 'one-message',
  title: 'One chart, one message',
  summary: 'Removing clutter, guiding the eye, notes on the chart.',
  sections: [
    {
      heading: 'Every line costs attention',
      html: `
<p>A chart straight from the tool has everything: grid, frame, legend, numbers at each point, six colours. None of it is wrong. But each thing wants to be looked at, and the eye can't know what matters.</p>
<p><b>First take away, then point.</b> Ask of each element: would something be missing if it were gone?</p>
<ul><li>Numbers at <b>every</b> bar and an axis as well: one of the two is enough.</li><li>A legend with one entry: away.</li><li>Colours that mean nothing: away.</li><li>"$" at each of ten numbers: once in the subtitle.</li><li>Lines around the chart: away. White space separates better.</li></ul>
`
    },
    {
      heading: 'Guiding the eye',
      html: `
<p>When everything is quiet, a small sign is enough. In this order of strength:</p>
<ol><li><b>Colour</b>: one bar in colour, the rest grey</li><li><b>Position</b>: the important thing at the top or right at the beginning</li><li><b>Size</b>: one large number</li><li><b>Text on the spot</b>: a note exactly where something happens</li></ol>
<p>A <b>note</b> on the chart is worth more than a paragraph below it. "Roadworks, 2 March to 22 May" right at the dent answers the question before it is asked. At most two or three notes per chart, though.</p>
`
    },
    {
      heading: 'One message',
      html: `
<p>If you want to say two things, draw two charts. That feels wasteful, but reads faster than one chart with everything.</p>
<p>A test: show somebody the chart for <b>five seconds</b>, take it away, and ask: "What did it say?" If the answer is your title, you are done.</p>
`,
      tip: 'Two versions are allowed: the quiet one for the report, and the one with everything in the appendix, for people who want to look things up. Tables are better for that anyway.'
    }
  ],
  exercises: [
    {
      id: 'one-message-1',
      title: 'Silence, please',
      instructions: `<p>Four lines, four colours, a title without a statement. The story is Station Road, and only that.</p>
<ol><li>Let only <b>Station Road</b> keep its colour.</li><li>Say in the title what happened there.</li><li>Draw a line at 3,420, the average of March to May 2025, as a <b>reference</b>.</li></ol>`,
      kind: 'chart',
      data: function (FERN) { var m = {}; FERN.sales().forEach(function (s) { if (s.date >= '2025-01-01') { var k = s.date.slice(0, 7) + '-01|' + s.shop; m[k] = (m[k] || 0) + s.sales; } }); return Object.keys(m).sort().map(function (k) { return { month: k.split('|')[0], shop: k.split('|')[1], sales: Math.round(m[k]) }; }); }, chart: { type: 'line', x: 'month', xt: 'time', y: 'sales', color: 'shop', agg: 'sum', title: 'Sales by month and shop' }, fields: { month: { t: 'date', label: 'month' }, shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'color', 'hl', 'ref', 'label', 'title'], types: ['line', 'area', 'column'],
      goals: [
      { t: 'Only Station Road stands out', f: function (s, h) { return ([].concat(h.hl || []).join() === 'Station Road'); } },
      { t: 'The title names the shop and says what happened', f: function (s, h) { return (/Station Road/.test(h.title) && h.title.split(/\s+/).length >= 5 && !/^Sales by/.test(h.title)); } },
      { t: 'A line shows last spring\'s level', f: function (s, h) { return (!!(h.c.refs && +h.c.refs[0].v === 3420)); } }
    ],
      ask: [
      { q: 'Why are the other three shops still in the picture?', options: [['Out of politeness', 'Politeness isn\'t a reason for lines.'], ['As a comparison: one sees that only Station Road had no spring', 'In grey, they give the background without shouting.'], ['Because the tool wants it', 'You decide, not the tool.']], answer: 1 }
    ],
      solution: `hl Station Road
ref 3420
title Station Road missed the spring, and was back in June`
    },
    {
      id: 'one-message-2',
      title: 'Two messages',
      instructions: `<p>You want to show: sales are rising, <b>and</b> the margin stays the same. Which solution is best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only the sales, the margin is boring', why: 'That it stays the same is half of the news.' },
      { text: 'One chart with two scales, left $ and right %', why: 'The two lines cross somewhere, and everybody looks for a meaning in it.' },
      { text: 'Two small charts side by side, each with its own title', why: 'Each has one message, and they can be compared.' },
      { text: 'A table with 60 numbers', why: 'Good for looking up, not for saying something.' }
    ],
      answer: 2,
      explain: 'Two messages, two charts.'
    }
  ],
  quiz: [
    { q: 'What do you do first with a chart that is too full?', options: ['Add an explanation', 'Take away what nobody misses', 'Make it bigger', 'Use more colours'], answer: 1, explain: 'First silence, then point.' },
    { q: 'Which sign guides the eye most strongly?', options: ['A footnote', 'A frame around everything', 'One thing in colour, the rest grey', 'Bold numbers everywhere'], answer: 2, explain: 'The contrast does the work.' },
    { q: 'What is the five-second test?', options: ['The chart loads in five seconds', 'Somebody sees it for five seconds and then says what the message was', 'You draw it in five seconds', 'It shows five values'], answer: 1, explain: 'If the answer is your title, the chart works.' }
  ],
  project:
  {
    id: 'one-message-p',
    title: 'From the tool to the talk',
    instructions: `<p>Take a chart you made yourself in this course (or one from a newspaper). Write down how you would get it ready for a talk.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is the one message?', placeholder: '...', rows: 4 }, { label: 'What do I take away? (at least four things)', placeholder: '...', rows: 4 }, { label: 'What do I point at, and how?', placeholder: '...', rows: 4 }, { label: 'Which note stands on the chart?', placeholder: '...', rows: 4 }, { label: 'Five-second test: who, and what did they say?', placeholder: '...', rows: 4 }],
    checklist: ['The message is one sentence', 'For each thing removed, there is a reason', 'There is only one accent colour', 'Somebody really did the five-second test'],
    model: `<p><b>Message:</b> Online grows, the shops stay the same.</p>
<p><b>Away:</b> the frame, the grid except for three lines, the legend (names stand at the lines), the numbers at each point, the "$" at the axis (it is in the subtitle).</p>
<p><b>Point:</b> Online in dark green, the three shops in grey. The last value is written at the end of the line: 32,201.</p>
<p><b>Note:</b> none is needed here. For Station Road: "Roadworks, March to May".</p>
<p><b>Test:</b> Milo, five seconds: "Online goes up." He didn't see that his shop dips. That is all right, it is another chart.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
