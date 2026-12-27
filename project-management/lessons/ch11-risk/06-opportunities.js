window.LESSONS.push({
  id: 'opportunities',
  title: 'Good surprises',
  summary: 'Opportunities, and how not to miss them.',
  sections: [
    {
      heading: 'Risk has a good side',
      html: `
<p>"Risk" sounds like trouble. But uncertainty goes in both directions. The town might support buildings made of timber: $4,000. The neighbour might sell the strip of meadow. The app might be so popular on Mill Lane that Station Road wants it too.</p>
<p>An <b>opportunity</b> is an uncertain event with a <b>good</b> effect. If you don't look for it, it passes by, and nobody notices, because there's no complaint about luck that was missed.</p>
`
    },
    {
      heading: 'Four answers again',
      html: `
<p>As with threats, only turned round:</p>
<div class="tbl"><table><tr><th>Threat</th><th>Opportunity</th><th>Example "support for timber"</th></tr><tr><td>Avoid</td><td><b>Exploit:</b> make sure that it happens</td><td>Change the drawing so that it certainly fits the rules</td></tr><tr><td>Reduce</td><td><b>Enhance:</b> make it more likely</td><td>Ask somebody who has already filled in the form</td></tr><tr><td>Share</td><td><b>Share:</b> do it together with somebody</td><td>An energy adviser who gets 10% of it</td></tr><tr><td>Accept</td><td><b>Accept:</b> be glad if it comes</td><td>The article in the newspaper</td></tr></table></div>
`
    },
    {
      heading: 'Where they come from',
      html: `
<p>Ask in the same round in which you look for risks: <b>"What could go surprisingly well, and would we be ready for it?"</b> That second half counts. If 200 people come on the first day instead of 60, that's a chance if there's enough cake, and a threat if there isn't.</p>
<p>And look at your threats: many have a twin. "Timber gets dearer" is also "we could sell the leftover beams for a good price".</p>
`,
      tip: 'Put chances in the same list as threats, just with a different colour. In a list of their own nobody looks at them.'
    }
  ],
  exercises: [
    {
      id: 'opportunities-1',
      title: 'Which chance first?',
      instructions: `<p>Three chances. What are they worth, and what does it cost to go after them?</p>`,
      kind: 'sheet',
      sheet: `Chance | Probability | Gain | Cost of going after it | Expected gain | What remains
Support for timber buildings | 50% | 4000 | 300 | . | .
Selling the old greenhouse glass | 80% | 250 | 180 | . | .
Selling the app to other garden shops | 5% | 30000 | 2500 | . | .
!format B2:B4 0%
!format C2:F4 $#,##0;-$#,##0
!width A 290
!width D 180
!input E2:F4`,
      goals: [
      { t: 'Column E: probability times gain', f: function (s, h) { return ([2,3,4].every(r => h.is('E' + r, '=B' + r + '*C' + r))); } },
      { t: 'Column F: minus the cost', f: function (s, h) { return ([2,3,4].every(r => h.is('F' + r, '=B' + r + '*C' + r + '-D' + r))); } }
    ],
      ask: [
      { q: 'What do you do with the third one, the dream of selling the app?', options: [['Cross it out', 'That would be a pity. It costs nothing to keep it.'], ['Go after it, $30,000!', 'With 5% it\'s −$1,000 on average, and it costs your team time.'], ['Write it down and look again after the test. If it goes well, the probability changes', 'A chance for later isn\'t a lost one.']], answer: 2 }
    ],
      hint: 'E2 <code>=B2*C2</code>, F2 <code>=E2-D2</code>.',
      solution: `E2: =B2*C2
F2: =E2-D2
fill E2:F2 to E3:F4`
    },
    {
      id: 'opportunities-2',
      title: '200 instead of 60',
      instructions: `<p>"On the first day there might be 200 people," says Milo. "Wonderful!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then we\'d better not announce it."', why: 'That\'s how you avoid a chance.' },
      { text: '"That\'s very unlikely."', why: 'Perhaps. But Milo knows the festival.' },
      { text: '"Let\'s hope for the best."', why: 'With 30 seats and 60 pieces of cake?' },
      { text: '"Then it\'s a chance only if we\'re ready: a second coffee machine for a day, 200 cookies, and somebody who takes orders in the queue."', why: 'Exploit it. Otherwise 140 people tell others how long they waited.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is an opportunity in risk management?', options: ['A cheap offer', 'An uncertain event with a good effect', 'A new project', 'A risk that didn\'t happen'], answer: 1, explain: 'Uncertainty goes in both directions.' },
    { q: 'What does "exploit" mean?', options: ['To take advantage of the team', 'To make sure that the good event happens', 'To wait and see', 'To insure it'], answer: 1, explain: 'The opposite of "avoid".' },
    { q: 'Why do you ask "Would we be ready for it?"', options: ['To dampen the enthusiasm', 'Because an unprepared chance quickly becomes a problem', 'Because of the insurance', 'For the report'], answer: 1, explain: '200 guests and 60 pieces of cake.' }
  ],
  project:
  {
    id: 'opportunities-p',
    title: 'Three chances',
    instructions: `<p>In a project of yours:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three uncertain things with a good effect', placeholder: '...', rows: 4 }, { label: '2. For each: how likely, what is it worth?', placeholder: '...', rows: 4 }, { label: '3. Which answer: exploit, enhance, share, accept? What exactly do you do?', placeholder: '...', rows: 4 }, { label: '4. For one of them: are you ready if it comes?', placeholder: '...', rows: 4 }],
    checklist: ['They are really uncertain, not planned', 'At least one has a task with a date', 'I thought about being ready'],
    model: `<p><b>1.</b> Our street party might be mentioned on the local radio (20%, 50 more guests). Enhance: I'll send two sentences and a photo by Monday. <b>2.</b> The baker might give us yesterday's bread for free (60%, $40). Enhance: go there with my daughter. <b>3.</b> The band of the school might play (30%). Share: they get the money from the hat.</p>
<p><b>Ready?</b> For 50 more guests: no. We need another 30 cups. The sports club lends them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
