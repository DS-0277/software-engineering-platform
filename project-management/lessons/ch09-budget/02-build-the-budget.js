window.LESSONS.push({
  id: 'build-the-budget',
  title: 'Building the budget',
  summary: 'From tasks and rates to a total.',
  sections: [
    {
      heading: 'From the bottom up',
      html: `
<p>You already have everything you need: the work packages (Chapter 5) and the estimates (Chapter 6). Now you put a price on each package:</p>
<p><b>work</b> (hours × hourly rate) <b>+ material + bought-in services = cost of the package</b></p>
<p>All the packages together are the <b>planned work</b>. Reserves are added to that; they get a lesson of their own next.</p>
<p>A number that somebody has given from the top ("It mustn't cost more than $90,000") is a target. The sum from the bottom is an estimate. If the two don't match, don't change the estimate. Change the scope.</p>
`
    },
    {
      heading: 'Rates',
      html: `
<p>An hour costs more than what a person has in their pocket at the end. Insurance, holidays, tools, a van. For an employee, companies often count one and a half to two times the wage. Ask Tess for the <b>internal rate</b>; she has one. For companies from outside, it's in the offer.</p>
<p>Write down the rate only once in your spreadsheet and refer to it. If Tom's hour costs $50 instead of $48 next year, you change one cell.</p>
`
    },
    {
      heading: 'Rows that tell you something',
      html: `
<p>A good budget has as many rows as there are decisions you want to follow later. Eight to fifteen for the café. "Building: $81,000" is too little; you don't notice where it's running away. Three hundred rows are too many; nobody looks.</p>
<p>Note beside every number <b>where it comes from</b>: offer, experience, guess. In three months you'll be grateful to yourself.</p>
`,
      tip: 'Sort the rows by cost. The three largest here are more than half of the total. That\'s where a second offer pays, not with the door handles.'
    }
  ],
  exercises: [
    {
      id: 'build-the-budget-1',
      title: 'The café budget',
      instructions: `<p>Hours, material and rates are there. Work out the cost of every package and the total.</p>`,
      kind: 'sheet',
      sheet: `Package | Hours | Rate | Material and services | Work | Cost | Share
Drawings, permission | 60 | 65 | 900 | . | . | .
Foundation | 90 | 48 | 5280 | . | . | .
Frame and roof | 210 | 48 | 9920 | . | . | .
Windows and door | 40 | 48 | 7680 | . | . | .
Water and electricity | 110 | 62 | 3380 | . | . | .
Floor and paint | 120 | 45 | 2600 | . | . | .
Kitchen machines | 30 | 62 | 11140 | . | . | .
Tables and counter | 50 | 45 | 3550 | . | . | .
Total | . | . | . | . | .
!format C2:F10 $#,##0
!format G2:G9 0%
!width A 180
!width D 180
!input E2:G9
!input F10`,
      goals: [
      { t: 'Column E: hours times rate', f: function (s, h) { return ([2,3,4,5,6,7,8,9].every(r => h.is('E' + r, '=B' + r + '*C' + r))); } },
      { t: 'Column F: work plus material, and the total in F10', f: function (s, h) { return ([2,3,4,5,6,7,8,9].every(r => h.is('F' + r, '=B' + r + '*C' + r + '+D' + r)) && h.is('F10', '=SUM(F2:F9)')); } },
      { t: 'Column G: the share of the total', f: function (s, h) { return ([2,3,4,5,6,7,8,9].every(r => h.is('G' + r, '=F' + r + '/$F$10'))); } }
    ],
      ask: [
      { q: 'Rosa has $90,000. What follows from your total?', options: [['The planned work costs $81,000, and $9,000 stay as a reserve', 'Exactly the 10% from the charter.'], ['We\'re too expensive', 'Compare the two numbers again.'], ['$9,000 are left, so there is money for a children\'s corner', 'That\'s the reserve. If you spend it now, it\'s missing in March.']], answer: 0 }
    ],
      hint: 'In G2 the total needs dollar signs: <code>=F2/$F$10</code>. Then fill down.',
      solution: `E2: =B2*C2
F2: =E2+D2
fill E2:F2 to E3:F9
F10: =SUM(F2:F9)
G2: =F2/$F$10
fill G2 to G3:G9`
    },
    {
      id: 'build-the-budget-2',
      title: 'From the top',
      instructions: `<p>The sum from the bottom is $97,000. Rosa: "It has to be 81. Go through the rows and take something off everywhere." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You find a hidden reserve in every row.', why: 'If it\'s really there, fine. Usually it\'s the last honesty.' },
      { text: 'You refuse.', why: 'Then somebody else does it who takes 16% off.' },
      { text: 'You take 16% off every row.', why: 'The wall doesn\'t get thinner because of that. Only the budget gets wrong.' },
      { text: '"At $81,000 we get this instead: 24 seats, and the terrace next year. Here are the rows that would go."', why: 'Less money, less scope. Now Rosa can decide.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'How does the cost of a work package come about?', options: ['From the target divided by the number of packages', 'Hours × rate + material + bought-in services', 'From the highest offer', 'Only from the material'], answer: 1, explain: 'From the bottom up, package by package.' },
    { q: 'The sum from the bottom is higher than the target. What do you change?', options: ['The hours, until it fits', 'The rates', 'The scope, or you ask for more money', 'The rounding'], answer: 2, explain: 'An estimate that has been pushed down is still the same work.' },
    { q: 'Why does the source belong beside every number?', options: ['Because accounting demands it', 'So that you know later which numbers to trust and which to check first', 'So that nobody changes them', 'For the archive'], answer: 1, explain: 'A guess with $11,000 deserves a phone call.' }
  ],
  project:
  {
    id: 'build-the-budget-p',
    title: 'Your budget',
    instructions: `<p>Make a budget from the bottom for a project of yours. A party, a balcony, a trip.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five to ten rows: hours × rate + material + services', placeholder: '...', rows: 4 }, { label: '2. The total, and the three largest rows', placeholder: '...', rows: 4 }, { label: '3. Where does each number come from: offer, experience, guess?', placeholder: '...', rows: 4 }, { label: '4. The target from above (what do you want to spend?), and what goes if the two don\'t match', placeholder: '...', rows: 4 }],
    checklist: ['My own hours are in it', 'Every number has a source', 'I didn\'t adjust the estimate to the target'],
    model: `<p><b>Balcony with plants, 6 m².</b> Boards 8 h × $20 + $240 = 400. Boxes 5 h × 20 + 90 = 190. Earth and plants 2 h + 130 = 170. Lamp, electrician: 180. Bench: 160. Van: 45. <b>Total: $1,145.</b></p>
<p><b>Largest:</b> boards, boxes, lamp.</p>
<p><b>Sources:</b> boards offer; boxes experience; plants guess; electrician phone call.</p>
<p><b>Target:</b> $900. What goes: the bench, we have two chairs. And the electrician waits until autumn. Total then $805 plus something for surprises.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
