window.LESSONS.push({
  id: 'capstone-cafe',
  title: 'The garden café',
  summary: 'A full plan: charter, scope, schedule, budget and risks.',
  sections: [
    {
      heading: 'Your task',
      html: `
<p>Mill Lane has a café, and it's doing well. Now Station Road wants one, too, a smaller one: 20 seats, March and April 2028. Rosa: "You've seen how it's done. This time, you plan it from the first page to the last. In two weeks I'd like to decide."</p>
<p>You'll build the whole plan in five steps. Each one uses what comes out of the one before:</p>
<ol><li><b>Charter:</b> what for, what, who, how much?</li><li><b>Scope:</b> what belongs in it, and what doesn't?</li><li><b>Schedule:</b> network, critical path, and a date that's too early.</li><li><b>Budget:</b> packages, reserves, a total.</li><li><b>Risks:</b> which one do you do something about first?</li></ol>
<p>Plan about 90 minutes, or do one step a day.</p>
`
    },
    {
      heading: 'What makes it a good plan',
      html: `
<p>At the end, read all five steps one after another and look for contradictions. This is what experienced people do first when they get a plan:</p>
<ul><li>Is there something in the scope that isn't in the budget?</li><li>Is there something in the budget that isn't in the schedule?</li><li>Does the largest risk have a measure, and does the measure have a day and a price?</li><li>Is there <i>one</i> date on which everything depends?</li></ul>
`,
      tip: 'Don\'t show Rosa five documents. Show her one page: what, by when, how much, the largest risk, and what you need from her. Have the rest with you.'
    }
  ],
  exercises: [
    {
      id: 'capstone-cafe-1',
      title: 'Step 2: does it belong to the project?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In scope', 'Out of scope', 'Ask Rosa'],
      items: [
      { text: 'Foundations for 30 m² in the yard', bucket: 'In scope', why: '' },
      { text: 'Training for the four people who\'ll work there', bucket: 'In scope', why: '' },
      { text: 'The safety check by the town', bucket: 'In scope', why: '' },
      { text: 'Tables and chairs for 20 guests', bucket: 'In scope', why: '' },
      { text: 'A new sign for the shop itself', bucket: 'Out of scope', why: '' },
      { text: 'Wages of the café team after the opening', bucket: 'Out of scope', why: '' },
      { text: 'A covered terrace', bucket: 'Out of scope', why: '' },
      { text: 'Does the café get the ordering app from the first day on?', bucket: 'Ask Rosa', why: '' },
      { text: 'May the bicycle stand in the yard go?', bucket: 'Ask Rosa', why: '' }
    ]
    },
    {
      id: 'capstone-cafe-2',
      title: 'Step 3: the schedule',
      instructions: `<p>The tasks have been estimated, the links are missing. Put them in, and find out when it'll be finished. Then look for a way to 12 April: that's 28 working days. Only the frame (at least 6 days, with a second carpenter) and the floor (at least 5) can be shortened.</p>`,
      kind: 'plan',
      plan: `start 2028-03-06
deadline 2028-04-12
off 2028-04-14, 2028-04-17
A | Permit and orders | 5 | | Tom
B | Foundations | 4 | | Tom
C | Frame and roof | 8 | | Tom
D | Water and electricity | 5 | | Lee
E | Windows and door | 3 | | Mina
F | Floor and paint | 6 | | Kim
G | Kitchen | 4 | | Lee
H | Train the team | 4 | | Yuna
I | Safety check | 1 | | Tom
J | Opening | 0`,
      can: ['links', 'days', 'baseline'], show: ['gantt', 'net'],
      goals: [
      { t: 'Foundations after the permit; frame, and water and electricity, after the foundations', f: function (s, h) { return (h.links('B') === 'A' && h.links('C') === 'B' && h.links('D') === 'B'); } },
      { t: 'Windows after the frame; the floor waits for the windows and for the pipes', f: function (s, h) { return (h.links('E') === 'C' && ['D, E', 'E, D'].includes(h.links('F'))); } },
      { t: 'Kitchen and training after the floor, check after the kitchen, opening after the check and the training', f: function (s, h) { return (h.links('G') === 'F' && h.links('H') === 'F' && h.links('I') === 'G' && ['H, I', 'I, H'].includes(h.links('J'))); } },
      { t: 'Save this first version as the baseline (31 days)', f: function (s, h) { return (!!s.base && s.base.end === 31); } },
      { t: 'Now 28 days or fewer, and only by shortening the frame (at least 6) and the floor (at least 5)', f: function (s, h) { return (h.links('J') && h.end <= 28 && h.t('C').d >= 6 && h.t('F').d >= 5 && h.t('A').d === 5 && h.t('B').d === 4 && h.t('D').d === 5 && h.t('E').d === 3 && h.t('G').d === 4 && h.t('H').d === 4 && h.t('I').d === 1); } }
    ],
      ask: [
      { q: 'It adds up to exactly 28 days. What do you tell Rosa?', options: [['"The 12th would only work if nothing at all goes wrong. I suggest promising 28 April and opening earlier if we\'re ready. Easter without a café is better than Easter with half a one."', 'An honest range, a suggestion, and she decides.'], ['"The 12th is impossible"', 'It isn\'t. It\'s unlikely, and you can say how unlikely.'], ['"12 April it is!"', 'Not a single day of air. The chance that everything goes well for 28 days is small.']], answer: 0 }
    ],
      hint: 'The path without shortening: A, B, C, E, F, G, I. Shorten C by 2 and F by 1.',
      solution: `links B = A
links C = B
links D = B
links E = C
links F = D, E
links G = F
links H = F
links I = G
links J = H, I
baseline
days C 6
days F 5`
    },
    {
      id: 'capstone-cafe-3',
      title: 'Step 4: the budget',
      instructions: `<p>Eight packages, four risks. Work out the contingency from the risks, the cost baseline, 4% management reserve on top of it, and what's left of the $60,000.</p>`,
      kind: 'sheet',
      sheet: `Package | Cost | . | Risk | Chance | Would cost | Value
Permit | 1200 | . | Frost in March | 30% | 3000 | .
Foundations | 5400 | . | Windows late | 25% | 4000 | .
Frame and roof | 14500 | . | Second painter | 40% | 1500 | .
Water, electricity | 6300 | . | Old pipes broken | 20% | 5000 | .
Windows | 5200
Floor and paint | 6800
Kitchen | 9600
Furniture | 4100
Planned work
Contingency
Cost baseline
Management reserve
Budget
Left of $60,000
!format B2:B15 $#,##0
!format E2:E5 0%
!format F2:G5 $#,##0
!width A 180
!width D 160
!width F 110
!input G2:G5 B10:B15`,
      goals: [
      { t: 'Column G: chance times cost for each risk', f: function (s, h) { return ([2,3,4,5].every(r => h.is('G' + r, '=E' + r + '*F' + r))); } },
      { t: 'Planned work and contingency', f: function (s, h) { return (h.is('B10', '=SUM(B2:B9)') && h.is('B11', '=SUM(G2:G5)')); } },
      { t: 'Cost baseline, 4% management reserve, budget', f: function (s, h) { return (h.is('B12', '=B10+B11') && h.is('B13', '=B12*4%') && h.is('B14', '=B12+B13')); } },
      { t: 'What\'s left', f: function (s, h) { return (h.is('B15', '=60000-B14')); } }
    ],
      ask: [
      { q: '$1,136 are left. Yuna: "Then we can have the nicer chairs!" What do you say?', options: [['"No, that\'s the reserve"', 'It isn\'t. It\'s not assigned to anything yet.'], ['"Yes, gladly"', 'They cost $1,900. And the second carpenter hasn\'t been paid for yet.'], ['"If we want the 12th, we\'ll need a second carpenter: about $1,100. Then nothing\'s left. Chairs or date: that\'s Rosa\'s decision"', 'Schedule and budget belong together.']], answer: 2 }
    ],
      solution: `G2: =E2*F2
fill G2 to G3:G5
B10: =SUM(B2:B9)
B11: =SUM(G2:G5)
B12: =B10+B11
B13: =B12*4%
B14: =B12+B13
B15: =60000-B14`
    },
    {
      id: 'capstone-cafe-4',
      title: 'Step 5: the first $300',
      instructions: `<p>The register has four risks. For which one do you spend money <b>today</b>?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Windows late: order twice.', why: 'Rather agree on a date with a penalty, and ask on Fridays.' },
      { text: 'Frost in March: buy covers.', why: 'Sensible, but not until the first frost has been forecast. That\'s a trigger.' },
      { text: 'Old pipes: $300 for a camera inspection before Rosa signs.', why: 'It turns the largest unknown into a fact, before anything\'s been dug up. If they\'re broken, you know it now, and not in week 3.' },
      { text: 'Second painter: hire one.', why: '$1,500 for something that\'ll perhaps never be needed.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'The plan comes to exactly 28 days without any air. What do you promise?', options: ['28 days', 'A later date that\'ll hold with a good chance, and you explain why', '27 days, to motivate everybody', 'Nothing'], answer: 1, explain: 'A plan without air is a wish.' },
    { q: 'Which risk do you take care of first?', options: ['The most expensive one', 'The most likely one', 'The one that you can turn into a fact cheaply now, before a large decision', 'The first in the list'], answer: 2, explain: '$300 for a look into the pipes before $60,000.' },
    { q: 'What do you look for when reading all five parts together?', options: ['Typing errors', 'Contradictions: something in the scope that isn\'t in the budget or the schedule', 'The nicest page', 'The number of pages'], answer: 1, explain: 'That\'s what an experienced reader does first.' }
  ],
  project:
  {
    id: 'capstone-cafe-p',
    title: 'The page for Rosa',
    instructions: `<p>Sum up your plan so that Rosa can decide in five minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What, by when (with a range), for how much?', placeholder: '...', rows: 4 }, { label: '2. The three things that everything depends on', placeholder: '...', rows: 4 }, { label: '3. The largest risk, and what you\'ve already done about it', placeholder: '...', rows: 4 }, { label: '4. What do you need from Rosa, by when?', placeholder: '...', rows: 4 }],
    checklist: ['All the numbers agree with the five steps', 'There\'s a range for the date', 'It ends with a question that can be answered with yes or no', 'I looked for contradictions between the steps'],
    model: `<p><b>Café at Station Road, page 1 of 1</b></p>
<p>20 seats in the yard, $58,900 of $60,000 with reserves. Ready between 18 and 28 April. The 12th would only be possible with a second carpenter ($1,100), and without a single day of air.</p>
<p><b>Everything depends on:</b> the permit (requested, reply by 10 March), dry weather for the foundations, windows on 28 March (agreed in writing, with a penalty).</p>
<p><b>Largest risk:</b> the old pipes. Camera inspection on Thursday, $300. If they're broken: $5,000, that's covered by the reserve only if nothing else happens.</p>
<p><b>From you by Friday:</b> may we begin on 6 March and promise 28 April? Yes or no.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
