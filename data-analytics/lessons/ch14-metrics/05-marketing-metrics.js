window.LESSONS.push({
  id: 'marketing-metrics',
  title: 'Marketing metrics',
  summary: 'Reach, cost per customer, return on ad spend, and who gets the credit.',
  sections: [
    {
      heading: 'The chain',
      html: `
<p>Advertising works in steps, and each step has a metric:</p>
<div class="tbl"><table><tr><th>Step</th><th>Metric</th><th>Calculation</th></tr><tr><td>seen</td><td>cost per 1,000 views (CPM)</td><td>cost ÷ views × 1,000</td></tr><tr><td>clicked</td><td>click rate (CTR), cost per click (CPC)</td><td>clicks ÷ views, cost ÷ clicks</td></tr><tr><td>bought</td><td>conversion, cost per order</td><td>orders ÷ clicks, cost ÷ orders</td></tr><tr><td>new customer</td><td><b>CAC</b>, customer acquisition cost</td><td>cost ÷ new customers</td></tr><tr><td>money</td><td><b>ROAS</b>, return on ad spend</td><td>sales from ads ÷ cost of ads</td></tr></table></div>
<p><b>ROAS 4</b> means: $4 of sales per $1 of advertising. Is this good? With a gross margin of 55%, $4 of sales leave $2.20. Minus the $1, $1.20 remain. With a ROAS of 1.8, nothing would be left. The limit is <code>1 ÷ margin</code>.</p>
`
    },
    {
      heading: 'Who gets the credit?',
      html: `
<p>Jana sees a photo on Instagram. A week later she searches for "fern shop Saltmarsh" and clicks on an ad. Then the newsletter comes with a voucher, and she buys for $40. Which channel brought the sale?</p>
<ul><li><b>Last click</b>: the newsletter, all $40. Simple, and very common.</li><li><b>First click</b>: Instagram, all $40.</li><li><b>Linear</b>: a third each.</li><li><b>Position</b>: 40% first, 40% last, the rest in the middle.</li></ul>
<p>This is called <b>attribution</b>. No model is true: each is a rule for sharing out. The only real proof is a test: switch off a channel in some areas and compare.</p>
`
    },
    {
      heading: 'Blind spots',
      html: `
<ul><li><b>Ads for people who would have come anyway.</b> Whoever searches for "Fern & Field" already knows you. The ROAS of this ad is splendid, its real effect small.</li><li><b>What isn't measured</b>: recommendations by friends, posters, the shop window. In reports, this looks like "direct".</li><li><b>The platform grades itself.</b> Instagram and the search engine both count the same purchase. The sum is larger than your sales.</li></ul>
`,
      tip: 'Ask new customers at the till: "How did you find us?" It is imprecise, but it sees what no cookie can.'
    }
  ],
  exercises: [
    {
      id: 'marketing-metrics-1',
      title: 'The four campaigns',
      instructions: `<p>Gross margin 58%. Which campaign earns money?</p>
<ol><li><code>F2:F5</code>: cost per new customer (CAC).</li><li><code>G2:G5</code>: ROAS.</li><li><code>H2:H5</code>: what remains: sales × margin (<code>B8</code>) − cost.</li><li><code>B9</code>: the ROAS from which on nothing is lost.</li></ol>`,
      kind: 'sheet',
      sheet: `Campaign | Cost | Clicks | New customers | Sales | CAC | ROAS | Remains
Search: "Fern & Field" | 120 | 610 | 9 | 1480
Search: "houseplants" | 640 | 1150 | 41 | 1890
Instagram: photos | 480 | 2240 | 52 | 1260
Flyers in Westbury | 350 | | 11 | 390
.
.
Margin | 0.58
ROAS needed |
!format B2:B5 #,##0
!format C2:E5 #,##0
!format F2:F5 0.00
!format G2:G5 0.00
!format H2:H5 #,##0
!format B8 0%
!format B9 0.00
!width A 180
!input F2:H5
!input B9`,
      goals: [
      { t: 'Cost per new customer', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('F' + r, '=B' + r + '/D' + r))); } },
      { t: 'ROAS', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('G' + r, '=E' + r + '/B' + r))); } },
      { t: 'What remains', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('H' + r, '=E' + r + '*$B$8-B' + r, { within: 0.01 }))); } },
      { t: 'The limit', f: function (s, h) { return (h.is('B9', '=1/B8', { within: 0.005 })); } }
    ],
      ask: [
      { q: 'The first row has a ROAS of 12. Should all the money go there?', options: [['No: these people already know us. Many would have come without the ad', 'Only 9 new customers. Test it: switch it off for two weeks and count the orders.'], ['No, the clicks are too expensive', 'They are the cheapest by far.'], ['Yes, that is the best campaign', 'Who types "Fern & Field"?']], answer: 0 }
    ],
      solution: `F2: =B2/D2
fill F2 to F3:F5
G2: =E2/B2
fill G2 to G3:G5
H2: =E2*$B$8-B2
fill H2 to H3:H5
B9: =1/B8`
    },
    {
      id: 'marketing-metrics-2',
      title: '"Instagram loses money"',
      instructions: `<p>Instagram: cost $480, sales $1,260, ROAS 2.6, remains $251. New customers: 52. Ida wants to spend more there, Tess wants to cut it. What is missing for the decision?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, 2.6 is above the limit of 1.7', why: 'Right, but it is only about the first purchase.' },
      { text: 'What these 52 customers buy in the next twelve months', why: 'If they come again, the channel is worth far more. If they never return, less. You learn to calculate this in Chapter 15.' },
      { text: 'The number of likes', why: 'A vanity metric.' },
      { text: 'The cost per click', why: 'You can calculate it from the table, but it doesn\'t decide anything.' }
    ],
      answer: 1,
      explain: 'CAC only makes sense next to what a customer brings over time.'
    }
  ],
  quiz: [
    { q: 'Margin 50%. From which ROAS on do ads pay for themselves on the first purchase?', options: ['1', '1.5', '2', '5'], answer: 2, explain: '1 / 0.5.' },
    { q: 'What does "last click" do?', options: ['It shares equally', 'It gives all the credit to the last channel before the purchase', 'It asks the customer', 'It counts the clicks'], answer: 1, explain: 'Simple, and unfair to those who made the first contact.' },
    { q: 'What is the strongest proof that a channel works?', options: ['A high ROAS in the platform\'s report', 'Switching it off in one area and comparing with another', 'Many clicks', 'The opinion of the agency'], answer: 1, explain: 'It is an experiment, not a rule for sharing out.' }
  ],
  project:
  {
    id: 'marketing-metrics-p',
    title: 'Two reports, 140% credit',
    instructions: `<p>The search engine reports: "Our ads brought 60% of your online sales." Instagram reports: "80% come from us." Together 140%. Rosa asks: "Who is lying?"</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do you tell Rosa?', placeholder: '...', rows: 4 }, { label: 'How do both count?', placeholder: '...', rows: 4 }, { label: 'What do you suggest instead?', placeholder: '...', rows: 4 }],
    checklist: ['Nobody has to be lying: both count the same purchase', 'The term last click or attribution is explained in one sentence', 'There is one own way of counting for the company', 'A test is suggested, with a comparison group'],
    model: `<p><b>To Rosa.</b> Neither. Both count every purchase for which their ad was seen or clicked at some point. Whoever did both is counted twice.</p>
<p><b>How they count.</b> Each looks only at its own ads: "Clicked with us in the last 30 days and bought: this belongs to us." They don't know about each other.</p>
<p><b>Instead.</b> We count ourselves in the order system: each order belongs to exactly one channel, by the last click. The sum is then 100%. We know that this is unfair to Instagram, because it is often at the beginning. So once a year we test: four weeks without Instagram ads in Oakford, with ads in Saltmarsh, and compare the growth of both.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
