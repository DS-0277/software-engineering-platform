window.LESSONS.push({
  id: 'describe-and-rank',
  title: 'Describing and ranking',
  summary: 'Cause, event, effect, likelihood and impact.',
  sections: [
    {
      heading: '"Weather" isn\'t a risk',
      html: `
<p>"Weather. Suppliers. Budget." Such lists are of no use, because nobody can do anything with them. A risk needs a whole sentence with three parts:</p>
<p><b>Because</b> [cause], [event] <b>may happen, so that</b> [effect].</p>
<p>"<b>Because</b> the timber comes from a single sawmill, the delivery <b>may</b> be two weeks late, <b>so that</b> the roof isn't on before the rain in March."</p>
<p>Each part shows a place where you can do something: a second sawmill (cause), ordering earlier (event), a tarpaulin (effect).</p>
`
    },
    {
      heading: 'How likely, how bad?',
      html: `
<p>You can't deal with forty risks. So you rank them by two questions, each from 1 to 5:</p>
<ul><li><b>Likelihood:</b> 1 hardly (below 10%), 3 perhaps (about a third), 5 almost certain (above 70%)</li><li><b>Impact:</b> 1 hardly noticeable, 3 hurts (a week, $3,000), 5 the project is in danger</li></ul>
<p><b>Rank = likelihood × impact.</b> From 15 it's red, from 8 yellow.</p>
<p>Write down beforehand what a 3 means <b>in your project</b>, in days and dollars. Otherwise everybody marks something different, and you argue about numbers instead of risks.</p>
`
    },
    {
      heading: 'Where the grid misleads',
      html: `
<p><b>5 × 1 and 1 × 5 both give 5.</b> But they aren't the same. "It'll certainly rain a little" is a nuisance. "The scaffold collapses" is unlikely and a catastrophe. So look at everything with impact 5 separately, however unlikely it is.</p>
<p><b>The numbers are estimates.</b> 12 isn't "20% worse than 10". They help you sort, nothing more.</p>
<p>And a third question often helps: <b>how much time do we have left?</b> A yellow risk for next week comes before a red one for May.</p>
`,
      tip: 'When two people give different marks, don\'t take the average. Ask both why. One of them knows something.'
    }
  ],
  exercises: [
    {
      id: 'describe-and-rank-1',
      title: 'The ranking',
      instructions: `<p>Work out the rank, and say what colour it is. Then sort the list, with the largest at the top.</p>`,
      kind: 'sheet',
      sheet: `Risk | Likelihood | Impact | Rank | Colour
Timber two weeks late | 3 | 4 | . | .
Rain in the week of the roof | 4 | 2 | . | .
Kitchen builder goes bankrupt | 1 | 5 | . | .
Rock in the ground | 2 | 3 | . | .
Ms Lind wants a second emergency exit | 4 | 4 | . | .
Lamps are sold out | 2 | 1 | . | .
!width A 300
!input D2:E7`,
      goals: [
      { t: 'Column D: likelihood times impact', f: function (s, h) { return ([2,3,4,5,6,7].every(r => h.is('D' + r, '=B' + r + '*C' + r))); } },
      { t: 'Column E: "red" from 15, "yellow" from 8, otherwise "green"', f: function (s, h) { return ([2,3,4,5,6,7].every(r => h.is('E' + r, '=IF(D' + r + '>=15,"red",IF(D' + r + '>=8,"yellow","green"))'))); } },
      { t: 'Sorted by rank, the largest at the top', f: function (s, h) { return (h.sorted('D2:D7', true) && h.v('D2') === 16); } }
    ],
      ask: [
      { q: 'The bankruptcy of the kitchen builder is "green". Do you forget about it?', options: [['I set the likelihood to 4 so that it gets red', 'Then you\'re cheating yourself.'], ['Yes, green is green', 'Impact 5 means: the project is in danger.'], ['No. Everything with impact 5 gets a look of its own, for example payment only after delivery', 'Unlikely isn\'t the same as harmless.']], answer: 2 }
    ],
      hint: '<code>=IF(D2&gt;=15,"red",IF(D2&gt;=8,"yellow","green"))</code>',
      solution: `D2: =B2*C2
E2: =IF(D2>=15,"red",IF(D2>=8,"yellow","green"))
fill D2:E2 to D3:E7
sort A1:E7 by D desc`
    },
    {
      id: 'describe-and-rank-2',
      title: 'Which sentence helps?',
      instructions: `<p>Four ways to write down the same worry. With which one can somebody do something?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Because the oven is made to order and there is only one maker, it may come three weeks late, so that the kitchen can\'t be accepted before 14 May."', why: 'Cause, event, effect. You see three places to do something at once.' },
      { text: '"It is important to keep an eye on the oven."', why: 'That\'s a wish.' },
      { text: '"Risk: suppliers."', why: 'What about them?' },
      { text: '"The oven comes late."', why: 'Why, and what happens then?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which three parts belong to a risk sentence?', options: ['Who, what, when', 'Cause, event, effect', 'Likelihood, impact, colour', 'Problem, solution, cost'], answer: 1, explain: 'Because ..., ... may happen, so that ...' },
    { q: 'Likelihood 1, impact 5. What do you do?', options: ['Nothing, the rank is only 5', 'Look at it separately, because the project would be in danger', 'Rank it like 5 × 1', 'Take it off the list'], answer: 1, explain: 'Unlikely catastrophes disappear in the ranking.' },
    { q: 'Two people give 2 and 5 for the same risk. What now?', options: ['Take 3.5', 'Take the 5 to be safe', 'Ask both for their reasons', 'Let the project manager decide'], answer: 2, explain: 'The difference is the most valuable information.' }
  ],
  project:
  {
    id: 'describe-and-rank-p',
    title: 'Five whole sentences',
    instructions: `<p>Take five risks from your premortem.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Each as a sentence: because ..., ... may ..., so that ...', placeholder: '...', rows: 4 }, { label: '2. What do 1, 3 and 5 mean in your project, in days and money?', placeholder: '...', rows: 4 }, { label: '3. Likelihood, impact, rank for each', placeholder: '...', rows: 4 }, { label: '4. Which one do you look after first, and does it have the highest rank?', placeholder: '...', rows: 4 }],
    checklist: ['Each sentence has cause, event and effect', 'The scale was fixed before the marks', 'I looked separately at everything with impact 5'],
    model: `<p><b>1.</b> Because only my sister knows the way to the house, we may arrive late, so that the food gets cold. 2 × 2 = 4. <b>2.</b> Because the photographer hasn't confirmed anything in writing, they may not come, so that there are no pictures. 2 × 5 = 10. <b>3.</b> Because the weather is changeable in August, it may rain in the afternoon, so that 60 people stand in a hall for 40. 3 × 4 = 12. <b>4.</b> Because the hall has only one fuse, the electricity may fail when the band plays, so that it gets dark and quiet. 3 × 3 = 9. <b>5.</b> Because my speech is long, somebody may fall asleep. 4 × 1 = 4.</p>
<p><b>Scale:</b> 1 = a laugh, 3 = an hour or $300, 5 = nobody will ever forget it, and not in a good way.</p>
<p><b>First:</b> the photographer, although the rain has a higher rank. A phone call takes three minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
