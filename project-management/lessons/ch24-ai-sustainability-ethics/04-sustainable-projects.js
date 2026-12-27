window.LESSONS.push({
  id: 'sustainable-projects',
  title: 'Sustainable projects',
  summary: 'Materials, energy, people and long life.',
  sections: [
    {
      heading: 'What stays when the project has gone',
      html: `
<p>The café will be built in ten weeks. It'll stand there for thirty years, need electricity every day, and one day be demolished. Most of the effects of a project come <i>after</i> it, but they're decided <i>in</i> it, mostly in the first weeks, when nobody's thinking about it.</p>
<p>The eighth edition of the PMBOK Guide made sustainability one of its six principles, and it's in the PMP exam. Three sides are usually meant: <b>environment, people, money</b>. All three over the whole life of the thing.</p>
`
    },
    {
      heading: 'Where you\'ve got influence',
      html: `
<ul><li><b>Need less:</b> does the terrace have to be that large? The greenest square metre is the one that isn't built.</li><li><b>Reuse:</b> the old bricks, the chairs from Oakford.</li><li><b>Cost over the whole life</b> instead of purchase price: the cheap oven uses $400 more electricity a year.</li><li><b>Long-lasting and repairable:</b> screwed instead of glued.</li><li><b>People:</b> fair working hours on the site, noise for the neighbours, suppliers who pay properly.</li><li><b>Software, too:</b> pictures that aren't larger than necessary, old tablets that go on being used.</li></ul>
`
    },
    {
      heading: 'Honest',
      html: `
<p>"Climate-neutral!" on the sign, because you bought a certificate for $80: this is called <b>greenwashing</b>. Better one sentence that's true: "The walls are made of bricks from the old barn, and we heat with the waste heat from the oven." Say what you did, how you measured it, and what you haven't managed.</p>
`,
      tip: 'Put one line into every comparison of offers: <i>"What does it cost over ten years, including electricity, repairs and disposal?"</i> You don\'t have to convince anybody of the environment for that. The number does it.'
    }
  ],
  exercises: [
    {
      id: 'sustainable-projects-1',
      title: 'The cheap oven',
      instructions: `<p>Two ovens. What do they cost over ten years?</p>`,
      kind: 'sheet',
      sheet: `. | Oven A | Oven B
Purchase | 3200 | 4900
Electricity per year | 980 | 610
Repairs per year | 150 | 80
Years | 10 | 10
Over all the years | . | .
B is cheaper from year | . |
!format B2:C4 $0
!format B6:C6 $0
!format B7 0.0
!width A 220
!input B6:C6 B7`,
      goals: [
      { t: 'B6 and C6: purchase plus years times (electricity + repairs)', f: function (s, h) { return (h.is('B6', '=B2+B5*(B3+B4)') && h.is('C6', '=C2+C5*(C3+C4)')); } },
      { t: 'B7: the difference in price divided by what B saves per year', f: function (s, h) { return (Math.abs(h.v('B7') - 1700 / 440) < 0.01); } }
    ],
      ask: [
      { q: 'Tess: "But the budget only has $3,500 for the oven!" What do you say?', options: [['"Then A"', 'Costs the café $2,700 more over ten years.'], ['"B costs $1,700 more today, and after four years it\'s paid for itself. Shall we ask Rosa to decide that?"', 'The project budget and the life of the café are two different purses. She has both.'], ['"We\'ll put it down under \'tables\'"', 'No.']], answer: 1 }
    ],
      solution: `B6: =B2+B5*(B3+B4)
fill B6 to C6
B7: =(C2-B2)/((B3+B4)-(C3+C4))`
    },
    {
      id: 'sustainable-projects-2',
      title: 'Which side?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Environment', 'People', 'Money, over the whole life'],
      items: [
      { text: 'Reuse the old bricks', bucket: 'Environment', why: '' },
      { text: 'Lamps that need a quarter of the electricity', bucket: 'Environment', why: '' },
      { text: 'No work before seven, because of the neighbours', bucket: 'People', why: '' },
      { text: 'A ramp, so that everybody gets in', bucket: 'People', why: '' },
      { text: 'A roof that\'s tight for 40 years instead of 15', bucket: 'Money, over the whole life', why: '' },
      { text: 'Chairs of which single parts can be ordered', bucket: 'Money, over the whole life', why: '' }
    ]
    },
    {
      id: 'sustainable-projects-3',
      title: '"That\'s got nothing to do with the project"',
      instructions: `<p>Tom: "How much electricity the oven uses later isn't our problem. We're building." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We\'re the only ones who can still decide it. In May it\'ll stand there for 15 years."', why: 'Influence is at the beginning.' },
      { text: '"It\'s a law."', why: 'Perhaps not.' },
      { text: '"The environment\'s important!"', why: 'He thinks so, too. But that\'s no answer to what he should do.' },
      { text: '"You\'re right."', why: 'And who decided on the oven?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When does a project have the greatest influence on its later effects?', options: ['At the end', 'At the beginning, when it\'s decided what will be built and with what', 'After handover', 'Never'], answer: 1, explain: 'In May, the oven will be standing there.' },
    { q: 'What does "cost over the whole life" include?', options: ['Only the purchase', 'Purchase, operation, repairs and disposal', 'Only electricity', 'What the seller says'], answer: 1, explain: 'The cheapest is often the most expensive.' },
    { q: 'What\'s greenwashing?', options: ['Cleaning without chemicals', 'Making something look greener than it is', 'Saving water', 'A certificate'], answer: 1, explain: 'Better one small sentence that\'s true.' }
  ],
  project:
  {
    id: 'sustainable-projects-p',
    title: 'Your project over ten years',
    instructions: `<p>Take something that you're buying, building or organising.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What will remain of it after ten years?', placeholder: '...', rows: 4 }, { label: '2. What does it cost over this time, not only today?', placeholder: '...', rows: 4 }, { label: '3. What could you leave out, reuse, or repair?', placeholder: '...', rows: 4 }, { label: '4. Whom does it affect who isn\'t sitting at the table?', placeholder: '...', rows: 4 }],
    checklist: ['I calculated the whole life once', 'Something\'s been left out', 'I named somebody who isn\'t at the table'],
    model: `<p><b>New washing machine.</b> After ten years: a box to be disposed of.</p>
<p><b>Costs:</b> A $380 + 10 × $95 = $1,330. B $620 + 10 × $55 = $1,170. So B, although it hurts today.</p>
<p><b>Leave out / repair:</b> First ask what's wrong with the old one. (The filter. Eleven minutes, $0. The project's over.)</p>
<p><b>Not at the table:</b> the downstairs neighbour, who hears it spinning at 22:00. From now on until eight at the latest.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
