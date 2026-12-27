window.LESSONS.push({
  id: 'metric-trees',
  title: 'Metric trees',
  summary: 'How a big number is built from small ones.',
  sections: [
    {
      heading: 'Large numbers have branches',
      html: `
<p>"Sales are falling" helps nobody. Sales consist of parts:</p>
<p><code>sales = visitors × conversion × average order</code></p>
<ul><li><b>Visitors</b>: how many come?</li><li><b>Conversion</b>: which share buys?</li><li><b>Average order</b>: how much does each spend? It can be split again: pieces per order × price per piece.</li></ul>
<p>If you know the tree, you know where to look, and who can do something: visitors are up to marketing, conversion to staff and the range of goods, prices to purchasing.</p>
`
    },
    {
      heading: 'Plus or times',
      html: `
<p>Branches are connected in one of two ways:</p>
<ul><li><b>Plus</b>: sales = Harbour Street + Mill Lane + Station Road + Online. Changes can simply be added.</li><li><b>Times</b>: sales = orders × average order. Percentages nearly add up: +10% orders and +5% average order give +15.5%, because 1.10 × 1.05 = 1.155.</li></ul>
<p>For small changes you may add the percentages in your head. For large ones, you must multiply.</p>
`
    },
    {
      heading: 'Building your own',
      html: `
<ol><li>Start with the number at the top.</li><li>Ask: "What is it made of?" The answer must be <b>complete</b> and must <b>calculate</b> exactly.</li><li>Go on until you reach something that somebody can influence.</li><li>Two or three levels are enough.</li></ol>
<p>Test: put in real numbers from below. Does the number at the top come out?</p>
`,
      tip: 'Draw the tree on paper in your first week in a new job. Show it to three people. You will learn more than from any handbook.'
    }
  ],
  exercises: [
    {
      id: 'metric-trees-1',
      title: 'The tree of Harbour Street',
      instructions: `<p>A door counter counts the visitors. Build the tree for the two half-years.</p>
<ol><li><code>B4:C4</code>: conversion (orders / visitors). <code>B7:C7</code>: average order. <code>B8:C8</code>: pieces per order. <code>B9:C9</code>: price per piece.</li><li><code>B11:C11</code>: the check: visitors × conversion × pieces per order × price per piece.</li><li><code>D2:D9</code>: the change in percent.</li></ol>`,
      kind: 'sheet',
      sheet: `Harbour Street | H1 2025 | H1 2026 | Change
Visitors | 4050 | 4310
Orders | 1204 | 1243
Conversion | |
Pieces | 3990 | 4087
Sales | 32977 | 34442
Average order | |
Pieces per order | |
Price per piece | |
.
Check | |
!format B2:C3 #,##0
!format B4:C4 0.0%
!format B5:C6 #,##0
!format B7:C9 0.00
!format D2:D9 0.0%
!format B11:C11 #,##0
!width A 150
!input B4:C4
!input B7:C9
!input B11:C11
!input D2:D9`,
      goals: [
      { t: 'The branches', f: function (s, h) { return (['B', 'C'].every((c) => h.is(c + '4', '=' + c + '3/' + c + '2') && h.is(c + '7', '=' + c + '6/' + c + '3') && h.is(c + '8', '=' + c + '5/' + c + '3') && h.is(c + '9', '=' + c + '6/' + c + '5'))); } },
      { t: 'The tree calculates back to the sales', f: function (s, h) { return (h.is('B11', 32977, { within: 0.5 }) && h.is('C11', 34442, { within: 0.5 })); } },
      { t: 'The changes', f: function (s, h) { return (['2', '3', '4', '5', '6', '7', '8', '9'].every((r) => h.is('D' + r, '=C' + r + '/B' + r + '-1'))); } }
    ],
      ask: [
      { q: 'Where does the growth of 4.4% come from?', options: [['From larger orders in pieces', 'Pieces per order fell slightly.'], ['From better selling', 'Look at the conversion.'], ['From 6.4% more visitors, and slightly higher prices per piece. The conversion has fallen', 'More people come in, but fewer of them buy. That is worth a question.']], answer: 2 }
    ],
      solution: `B4: =B3/B2
C4: =C3/C2
B7: =B6/B3
C7: =C6/C3
B8: =B5/B3
C8: =C5/C3
B9: =B6/B5
C9: =C6/C5
B11: =B2*B4*B8*B9
C11: =C2*C4*C8*C9
D2: =C2/B2-1
fill D2 to D3:D9`
    },
    {
      id: 'metric-trees-2',
      title: 'From the trunk to the leaves',
      instructions: `<p>Bring the levels of the tree for the subscriptions into order, from the top down.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Income from subscriptions per month', 'Number of subscribers × average fee', 'Subscribers last month + new ones − cancelled ones', 'New ones = visitors of the page × share who subscribe', 'What Ida can change today: the text on the page']
    }
  ],
  quiz: [
    { q: 'Orders +10%, average order −10%. What happens to sales?', options: ['They stay the same', 'They fall by 1%', 'They rise by 1%', 'They fall by 10%'], answer: 1, explain: '1.1 × 0.9 = 0.99.' },
    { q: 'How do you test a metric tree?', options: ['Ask the boss', 'Put in real numbers from below and see if the top number comes out', 'Count the branches', 'Draw it more neatly'], answer: 1, explain: 'A tree is a calculation, not a drawing.' },
    { q: 'When can changes of the branches simply be added?', options: ['Always', 'When the branches are connected with plus, such as shops', 'When they are connected with times', 'Never'], answer: 1, explain: 'With times, you multiply.' }
  ],
  project:
  {
    id: 'metric-trees-p',
    title: 'A tree for the newsletter',
    instructions: `<p>Ida wants more sales from the newsletter. Build the tree for "sales per newsletter".</p>`,
    kind: 'decision',
    prompts: [{ label: 'The top, and the first level as a formula', placeholder: 'sales = ... × ... × ...', rows: 4 }, { label: 'Check with numbers', placeholder: '2,100 receivers, 32% open it, 6% of these click, 9% of these buy, $26 per order', rows: 4 }, { label: 'Which leaf would you try first, and why?', placeholder: '...', rows: 4 }],
    checklist: ['The formula is complete and only has things that can be counted', 'The check gives about $94 per newsletter', 'The suggestion looks at the leaf with the largest loss or the simplest test', 'It names what could get worse (people unsubscribing)'],
    model: `<p><b>Formula.</b> Sales = receivers × opening rate × click rate × purchase rate × average order.</p>
<p><b>Check.</b> 2,100 × 0.32 = 672 open. × 0.06 = 40 click. × 0.09 = 3.6 buy. × $26 = <b>$94</b>.</p>
<p><b>First leaf.</b> The click rate: only 6% of those who open it click. A clear button instead of five links can be tested next week, with half the receivers. The opening rate would need new subject lines, which is a test of its own. The number of receivers grows slowly.</p>
<p><b>What could get worse.</b> If we write more often or louder, more people unsubscribe, and the first leaf shrinks. So we count that as well.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
