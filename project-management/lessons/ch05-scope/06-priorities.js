window.LESSONS.push({
  id: 'priorities',
  title: 'Deciding what comes first',
  summary: 'MoSCoW, value and effort, when everything is important.',
  sections: [
    {
      heading: 'Everything is important',
      html: `
<p>Rosa has 24 wishes for the café and money for 14. You ask: "What is most important?" Rosa says: "Everything." That is an honest answer. Each wish has a reason.</p>
<p>So ask differently. Not "How important is it?" but <b>"What happens if it isn't there on 14 May?"</b></p>
`
    },
    {
      heading: 'MoSCoW',
      html: `
<p>This helps you to sort into four groups:</p>
<ul><li><b>Must:</b> Without it we can't open, or it isn't allowed. Safety check, toilet, coffee machine.</li><li><b>Should:</b> It hurts without it, but it works. Dishwasher: for four weeks we wash by hand.</li><li><b>Could:</b> Nice, if there is money left. Lights in the oak tree.</li><li><b>Won't, this time:</b> Agreed on, and written down. Stage for music.</li></ul>
<p>The name comes from the first letters. The catch is that the "must" group grows. As a rule of thumb, <b>it should take at most 60% of your effort</b>. If it's 90%, you have no air when something goes wrong, and something will.</p>
`
    },
    {
      heading: 'Value and effort',
      html: `
<p>Within a group it helps to look at two things: <b>How much does it bring? How much work is it?</b> Draw them as a picture with four fields:</p>
<div class="tbl"><table><tr><th></th><th>Little work</th><th>Much work</th></tr><tr><td><b>Much value</b></td><td>Do it first</td><td>Plan it well</td></tr><tr><td><b>Little value</b></td><td>When there is time</td><td>Leave it out</td></tr></table></div>
<p>A sign at the street costs $200 and brings guests every day. A heated floor costs $11,000 and nobody will notice it. You don't need a formula for that. You need the courage to say it.</p>
`,
      tip: 'Never let people hand out points in secret and then add them up. The talk about <i>why</i> somebody sees something as a "must" is worth more than the list.'
    }
  ],
  exercises: [
    {
      id: 'priorities-1',
      title: 'Must, should, could or won\'t?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Must', 'Should', 'Could', 'Won\'t this time'],
      items: [
      { text: 'Emergency exit according to the rules', bucket: 'Must', why: '' },
      { text: 'Coffee machine', bucket: 'Must', why: '' },
      { text: 'Dishwasher', bucket: 'Should', why: '' },
      { text: 'Sign at the street', bucket: 'Should', why: '' },
      { text: 'Lights in the oak tree', bucket: 'Could', why: '' },
      { text: 'Engraved spoons', bucket: 'Could', why: '' },
      { text: 'Stage for music', bucket: 'Won\'t this time', why: '' },
      { text: 'Second terrace', bucket: 'Won\'t this time', why: '' }
    ]
    },
    {
      id: 'priorities-2',
      title: 'Value for money',
      instructions: `<p>Eight wishes with a value from 1 to 10 (given by Rosa, Ida and three guests) and their cost. The budget for them is $9,000. Work out the value per $1,000, sort by it, and mark what fits.</p>`,
      kind: 'sheet',
      sheet: `Wish | Value | Cost | Value per $1,000 | Cost added up
Sign at the street | 8 | 400
Dishwasher | 9 | 2600
Heated floor | 3 | 11000
Awning for rainy days | 7 | 1800
Children's corner | 6 | 1500
Lights in the oak | 4 | 700
Designer lamps | 3 | 2400
Book shelf | 5 | 300
!format C2:C9 $#,##0
!format E2:E9 $#,##0
!format D2:D9 0.0
!width A 190
!width D 150
!width E 140
!input D2:E9`,
      tools: ['sort', 'format', 'rows'],
      goals: [
      { t: 'Column D: value divided by the cost in thousands', f: function (s, h) { return (h.all('D2:D9', (v, r) => h.is('D' + r, '=B' + r + '/(C' + r + '/1000)'))); } },
      { t: 'The list is sorted by column D, the best at the top', f: function (s, h) { return (h.sorted('D2:D9', true) && h.is('D2', '=B2/(C2/1000)')); } },
      { t: 'Column E adds up the costs from the top down', f: function (s, h) { return (h.all('E2:E9', (v, r) => h.is('E' + r, '=SUM($C$2:C' + r + ')'))); } }
    ],
      ask: [
      { q: 'Which wishes fit into $9,000 if you go from the top down?', options: [['All except the heated floor', 'Then E would have to be below $9,000 in the last but one row. It is $9,700.'], ['All except the designer lamps and the heated floor', 'Right. Six wishes for $7,300, and $1,700 are left for surprises.'], ['Only the first three', 'Look at how far column E stays below 9,000.']], answer: 1 },
      { q: 'The dishwasher has the highest value but isn\'t at the top. Is that a problem?', options: [['No, it still fits. But musts should never be in such a calculation: they are taken out first', 'Right. A ratio may only decide about things that you could leave out.'], ['The formula is wrong', '9 divided by 2.6 is 3.5.'], ['Yes, it must be first', 'Only if it\'s a must. Then it doesn\'t belong in this list at all.']], answer: 0 }
    ],
      hint: 'In D2: <code>=B2/(C2/1000)</code>, copy it down, then sort A1:E9 by D from large to small. After that, in E2: <code>=SUM($C$2:C2)</code>.',
      solution: `D2: =B2/(C2/1000)
fill D2 to D3:D9
sort A1:E9 by D desc
E2: =SUM($C$2:C2)
fill E2 to E3:E9`
    }
  ],
  quiz: [
    { q: 'Which question sorts wishes best?', options: ['"How important is it from 1 to 10?"', '"Who wants it?"', '"What happens if it isn\'t there on opening day?"', '"How much does it cost?"'], answer: 2, explain: 'If the answer is "nothing much", it isn\'t a must.' },
    { q: 'Everything ends up in "must". What do you do?', options: ['Ask for more money', 'Accept it', 'Ask for each one what would really happen without it, and keep to about 60% of the effort', 'Roll the dice'], answer: 2, explain: 'Without "should" and "could" you have nothing to give away when things get tight.' },
    { q: 'Something brings little and costs a lot. What do you do with it?', options: ['Do it last', 'Leave it out, and say so', 'Do it first, to have it over with', 'Split it up'], answer: 1, explain: '"Later" sounds friendlier, but it keeps the wish alive and the list long.' }
  ],
  project:
  {
    id: 'priorities-p',
    title: 'Twenty wishes for the app',
    instructions: `<p>The team has collected for the app test: order, cancel, see stock, pay, photos, search, ratings, message when ready, order history, plant care tips, loyalty points, three languages, dark mode, list for the shop team, share with friends, chat. There is time for about a third.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Must: without what does the test make no sense?', placeholder: '...', rows: 4 }, { label: '2. Should', placeholder: '...', rows: 4 }, { label: '3. Could', placeholder: '...', rows: 4 }, { label: '4. Won\'t, this time. For two of them: how do you explain it to the person who wanted it?', placeholder: '...', rows: 4 }],
    checklist: ['"Must" is less than 60% of the effort', 'I asked: what happens if it isn\'t there?', 'Something popular is in "won\'t"', 'My explanation doesn\'t sound like an excuse'],
    model: `<p><b>Must:</b> see plants with photos, order, list for the shop team, message when ready.</p>
<p><b>Should:</b> see stock, cancel.</p>
<p><b>Could:</b> search (with 20 plants, scrolling works too), order history.</p>
<p><b>Won't:</b> pay, ratings, tips, loyalty points, languages, dark mode, share, chat.</p>
<p><b>To Omar, who wanted care tips:</b> "They are good, and I'd like to have them. But they don't help us to find out whether people order at all. If the test works, they are among the first things we look at."</p>
<p><b>To Milo, who wanted dark mode:</b> "With 20 plants, people spend two minutes in there. We would use a week for something that nobody will miss."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
