window.LESSONS.push({
  id: 'baskets',
  title: 'What sells together',
  summary: 'Support, confidence and lift.',
  sections: [
    {
      heading: 'Three numbers for a pair',
      html: `
<p>"Whoever buys a plant buys a pot as well." Is that true? You need three numbers. Of 1,000 receipts of a café, 300 have coffee, 100 have cake and 60 have both:</p>
<ul><li><b>Support</b>: the share of <b>all</b> with both: 60 / 1,000 = <b>6%</b>. Is the pair frequent enough to matter?</li><li><b>Confidence</b>: of those with cake, how many also have coffee? 60 / 100 = <b>60%</b>.</li><li><b>Lift</b>: how much more than by chance? 60% / 30% = <b>2.0</b>. Cake buyers take coffee twice as often as everybody.</li></ul>
<div class="tbl"><table><tr><th>Lift</th><th>Meaning</th></tr><tr><td>about 1</td><td>nothing: they only meet by chance</td></tr><tr><td>clearly above 1</td><td>they belong together</td></tr><tr><td>clearly below 1</td><td>instead of each other</td></tr></table></div>
`
    },
    {
      heading: 'The great misunderstanding',
      html: `
<p>Everybody buys lavender. So lavender appears "together" with everything, simply because it is in so many baskets. High confidence, lift of 1: no connection.</p>
<p>That is why you never sort pairs by how often they occur, but look at the <b>lift</b>, and only at pairs with enough support. A pair that occurs three times can have a lift of 40, and mean nothing.</p>
`
    },
    {
      heading: 'What for?',
      html: `
<ul><li>Put things next to each other, or deliberately far apart, so that people walk through the shop</li><li>"Goes well with it" on the website</li><li>Sets: plant, pot and food for one price</li><li>Never give a discount on both: whoever takes both anyway pays less without a reason</li></ul>
<p>Whether it really helps is shown, as always, by a test in one shop.</p>
`,
      tip: 'Lift doesn\'t have a direction and says nothing about causes. It only says: more often than by chance.'
    }
  ],
  exercises: [
    {
      id: 'baskets-1',
      title: 'Three pairs from the workshop',
      instructions: `<p>Fern & Field gave 400 workshops. The table has how many bought what afterwards.</p>
<ol><li><code>F2:F4</code>: support, <code>G2:G4</code>: confidence (of those with A, how many have B?), <code>H2:H4</code>: lift.</li><li><code>B8</code>: the pair that belongs on one table. Condition: support of at least 2% and the highest lift.</li></ol>`,
      kind: 'sheet',
      sheet: `A | B | with A | with B | with both | Support | Confidence | Lift
Orchid | Orchid pot | 60 | 50 | 36
Lavender | Tomato plant | 240 | 200 | 121
Bonsai | Bonsai shears | 3 | 4 | 3
.
Participants | 400
.
Pair for the table | A
Answer |
!format F2:G4 0%
!format H2:H4 0.0
!width A 150
!width B 130
!input F2:H4
!input B8`,
      goals: [
      { t: 'Support', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('F' + r, '=E' + r + '/B6'))); } },
      { t: 'Confidence', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('G' + r, '=E' + r + '/C' + r))); } },
      { t: 'Lift', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('H' + r, '=(E' + r + '/C' + r + ')/(D' + r + '/B6)'))); } },
      { t: 'The answer (the name in column A)', f: function (s, h) { return (/orchid/i.test(String(h.v('B8')))); } }
    ],
      ask: [
      { q: 'Bonsai has a lift of 100. Why not this one?', options: [['100 is impossible', 'Calculate again: 1 / (4 / 400).'], ['Bonsai are too expensive', 'The price isn\'t in the table.'], ['Three people. The next two could overturn it', 'High lift with tiny support is nearly always chance, or simply unimportant.']], answer: 2 }
    ],
      solution: `F2: =E2/$B$6
fill F2 to F3:F4
G2: =E2/C2
fill G2 to G3:G4
H2: =G2/(D2/$B$6)
fill H2 to H3:H4
B8: Orchid`
    }
  ],
  quiz: [
    { q: 'A is in 50% of the baskets, B in 20%, both in 10%. How high is the lift?', options: ['0.5', '1', '2', '5'], answer: 1, explain: '50% × 20% = 10%: exactly what chance would give.' },
    { q: 'Which pairs should you ignore?', options: ['Those with a lift above 1', 'Those with a tiny support, however high the lift', 'Those with cheap products', 'The most frequent ones'], answer: 1, explain: 'Three baskets prove nothing.' },
    { q: '90% of those who buy bread also buy milk, and 90% of all customers buy milk. What do you conclude?', options: ['Bread brings milk', 'Nothing: the lift is 1', 'Milk brings bread', 'Bread and milk belong on one shelf'], answer: 1, explain: 'Confidence alone misleads if B is popular.' }
  ],
  project:
  {
    id: 'baskets-p',
    title: 'A table by the door',
    instructions: `<p>Milo wants to fill the table by the door with two things that "go together". From the receipts of Station Road he has: Snake plant + Monstera: 120 times (most frequent of all), lift 1.0. Mini cactus + Clay pot, small: 70 times, lift 1.2.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which pair do you suggest, and why?', placeholder: '...', rows: 4 }, { label: 'How do you explain the lift to Milo in one sentence?', placeholder: '...', rows: 4 }, { label: 'How do we test it?', placeholder: '...', rows: 4 }],
    checklist: ['It explains why the most frequent pair isn\'t automatically the best', 'The lift is explained without a formula', 'The lift of 1.2 isn\'t sold as a sensation', 'The test has a comparison and a time'],
    model: `<p><b>Suggestion.</b> Mini cactus with the small clay pot. Both are cheap, easy to take along, and bought together a little more often than by chance.</p>
<p><b>The lift.</b> "120 times sounds like a lot, but both plants are in very many baskets. That they meet there is about as likely as two people with a blue jacket meeting on a market day. With cactus and pot, it happens 20% more often than chance would do it."</p>
<p><b>The test.</b> 20% more is little, and it might be chance. So: four weeks with the table at Station Road, none at Mill Lane. We count baskets with both, per 100 receipts, before and after in both shops.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
