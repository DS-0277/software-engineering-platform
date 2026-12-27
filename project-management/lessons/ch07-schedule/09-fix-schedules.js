window.LESSONS.push({
  id: 'fix-schedules',
  title: 'Fix-it set: schedules',
  summary: 'Five plans that look good and don\'t work.',
  sections: [
    {
      heading: 'Five plans on your desk',
      html: `
<p>A colleague is on parental leave, and you take over five small projects. Each has a plan. Each plan has exactly one kind of mistake.</p>
<p>First the warm-up: eight statements about a plan. Which ones can be true?</p>
`,
      tip: 'Look at a strange plan in this order: tasks without a successor, bars that start on the first day, who does what, waiting times, the end. You\'ll find most mistakes within two minutes.'
    }
  ],
  exercises: [
    {
      id: 'fix-schedules-1',
      title: 'Ticket 1: The dangling task',
      instructions: `<p>The new website is finished on time, says the plan. But the <b>texts (D)</b> have no successor, and they're planned as if nobody needed them. The design (C) can't be finished without texts: let <b>C wait for D</b>. After that, look for the real end.</p>`,
      kind: 'plan',
      plan: `start 2027-06-07
deadline 2027-06-25
A | Choose a template | 2
B | Take photos | 3 | A
C | Design the pages | 5 | B
D | Write the texts | 9 | A
E | Test and go live | 2 | C`,
      can: ['links', 'days'], show: ['net', 'gantt'], tab: 'net',
      goals: [
      { t: 'C also waits for D', f: function (s, h) { return (h.links('C').split(/, */).includes('D') && h.links('C').split(/, */).includes('B')); } },
      { t: 'Save the date: a second person writes too, and D now takes 5 days', f: function (s, h) { return (h.t('D').d === 5 && s.R.spare >= 0); } }
    ],
      ask: [
      { q: 'What does the honest plan say?', options: [['On time, as before', 'Look at the card with the deadline.'], ['It ends too late, and the texts are on the critical path', 'The plan was never good. The missing link only hid it.'], ['Three days earlier', 'One more link can\'t make a project shorter.']], answer: 1 }
    ],
      solution: `links C = B, D
days D 5`
    },
    {
      id: 'fix-schedules-2',
      title: 'Ticket 2: Two places at once',
      instructions: `<p>The spring cleaning of the greenhouse. The plan says five days. Nobody noticed that <b>Kim</b> is supposed to be in two places. Look at the load, and then fix it by giving one task to <b>Lee</b>. It must still end within 6 days.</p>`,
      kind: 'plan',
      plan: `start 2027-02-15
person Kim 100
person Lee 100
A | Clear the benches | 1 | | Kim
B | Clean the glass | 3 | A | Kim
C | Scrub the floor | 3 | A | Kim
D | Put everything back | 1 | B, C | Kim`,
      can: ['who', 'level'], show: ['gantt', 'load'],
      goals: [
      { t: 'Nobody is planned twice', f: function (s, h) { return (h.over === 0); } },
      { t: 'Lee does something, and it still takes at most 6 days', f: function (s, h) { return (h.end <= 6 && s.P.tasks.some(t => t.who.some(w => w.name === 'Lee'))); } }
    ],
      hint: 'B or C to Lee. If you level instead, it takes eight days.',
      solution: `who C = Lee`
    },
    {
      id: 'fix-schedules-3',
      title: 'Ticket 3: No time to dry',
      instructions: `<p>The terrace. <b>The wood oil has to dry for 2 days</b> before the furniture goes on it, and the new <b>screws have a delivery time of 4 days</b> (task S, waits for nothing). B can't begin without screws. Put both into the plan.</p>`,
      kind: 'plan',
      plan: `start 2027-05-03
A | Take out the old boards | 1
B | Screw on the new boards | 2 | A
C | Oil them | 1 | B
D | Put the furniture back | 1 | C`,
      can: ['links', 'add', 'days'], show: ['gantt', 'net'],
      goals: [
      { t: 'S "Screws are delivered", 4 days, no predecessor. B waits for A and S', f: function (s, h) { return (h.has('S') && h.t('S').d === 4 && h.links('S') === '' && h.links('B').split(/, */).includes('S') && h.links('B').split(/, */).includes('A')); } },
      { t: 'D begins two days after the end of C', f: function (s, h) { return (/^C( FS)?\+2/.test(h.links('D'))); } }
    ],
      ask: [
      { q: 'How long does it take?', options: [['8 days', 'One of the two waiting times is still missing.'], ['5 days', 'That was the old plan.'], ['10 days, twice as long', '4 + 2 + 1 + 2 + 1. Nobody works slowly. The plan just didn\'t know about waiting.']], answer: 2 }
    ],
      hint: '<code>C FS+2</code> in the line of D.',
      solution: `add S | Screws are delivered | 4 |
links B = A, S
links D = C FS+2`
    },
    {
      id: 'fix-schedules-4',
      title: 'Ticket 4: Money for the wrong day',
      instructions: `<p>To save three days, the colleague had approved overtime for the painting (<b>B from 6 to 3 days, $900</b>). The end didn't move. Undo it, and instead shorten <b>C</b> as far as you have to (at least 6 days; $200 per day), until the deadline holds.</p>`,
      kind: 'plan',
      plan: `start 2027-08-02
deadline 2027-08-20
A | Walls | 3
B | Paint outside | 3 | A
C | Install the machines | 10 | A
D | Trial run | 4 | B, C`,
      can: ['days'], show: ['gantt', 'net'],
      goals: [
      { t: 'B has its 6 days again', f: function (s, h) { return (h.t('B').d === 6); } },
      { t: 'The deadline holds, and C has at least 6 days', f: function (s, h) { return (s.R.spare >= 0 && h.t('C').d >= 6); } },
      { t: 'You paid for no more days than needed', f: function (s, h) { return (s.R.spare === 0); } }
    ],
      ask: [
      { q: 'Why didn\'t the $900 help?', options: [['Because the painter was slow', 'He was three days faster. It just didn\'t matter.'], ['Overtime never helps', 'On the critical path it does.'], ['B had several days of float. A day saved there doesn\'t arrive at the end', 'Look at the "Spare" of B.']], answer: 2 }
    ],
      solution: `days B 6
days C 8`
    },
    {
      id: 'fix-schedules-5',
      title: 'Ticket 5: Everything begins on Monday',
      instructions: `<p>Five tasks, no links, all begin on the first day. "It takes eight days," says the plan for moving the shop office. Put it in order: the <b>cables (B)</b> after <b>emptying the room (A)</b>, <b>paint (C)</b> after the cables, the <b>furniture (D)</b> after the paint with <b>1 day of drying</b>, the <b>computers (E)</b> after the furniture. And then the deadline: C may be shortened to 2 days.</p>`,
      kind: 'plan',
      plan: `start 2027-09-06
deadline 2027-09-24
A | Empty the room | 2
B | Lay cables | 3
C | Paint | 4
D | Furniture | 2
E | Set up the computers | 3`,
      can: ['links', 'days'], show: ['net', 'gantt'], tab: 'gantt',
      goals: [
      { t: 'All four links are right, with one day of drying before D', f: function (s, h) { return (h.links('B') === 'A' && h.links('C') === 'B' && /^C( FS)?\+1/.test(h.links('D')) && h.links('E') === 'D'); } },
      { t: 'Win at least one day of reserve', f: function (s, h) { return (h.links('E') === 'D' && /\+1/.test(h.links('D')) && s.R.spare >= 1 && h.t('C').d >= 2 && h.t('A').d === 2 && h.t('B').d === 3 && h.t('D').d === 2 && h.t('E').d === 3); } }
    ],
      ask: [
      { q: 'How many days does it really take with the old durations?', options: [['8', 'That was the sum of nothing.'], ['15 days, exactly up to the deadline', '2 + 3 + 4 + 1 + 2 + 3. Without a single day of reserve.'], ['14', 'The drying is missing.']], answer: 1 }
    ],
      hint: '<code>C FS+1</code> in the line of D. Then give C fewer days.',
      solution: `links B = A
links C = B
links D = C FS+1
links E = D
days C 3`
    }
  ],
  quiz: [
    { q: 'You take over a plan. What do you look at first?', options: ['The colours', 'Whether tasks are missing their links', 'The end date', 'The number of tasks'], answer: 1, explain: 'Without links, the end date is only decoration.' },
    { q: 'A plan became twice as long after your correction. Who is to blame?', options: ['You', 'Whoever made the plan', 'Nobody. The work was always that long, only now it\'s visible', 'The tool'], answer: 2, explain: 'Pass it on like this too, or you won\'t get honest plans any more.' },
    { q: 'Overtime was paid, and the end didn\'t move. What had probably happened?', options: ['The people cheated', 'The shortened task had spare time', 'The day had only 24 hours', 'The plan had too few milestones'], answer: 1, explain: 'First the critical path, then the wallet.' }
  ],
  project:
  {
    id: 'fix-schedules-p',
    title: 'Your check for plans',
    instructions: `<p>Write a checklist with which you can check any strange plan in five minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Six to eight questions, in the order in which you ask them', placeholder: '...', rows: 4 }, { label: '2. Behind each one: which ticket would it have caught?', placeholder: '...', rows: 4 }, { label: '3. Which question do you ask the people instead of the plan?', placeholder: '...', rows: 4 }],
    checklist: ['All five tickets would have been found', 'The order is sensible: the quickest questions first', 'At least one question goes to a person'],
    model: `<ol><li>Does every task except the last have a successor? (Ticket 1)</li><li>Do several tasks begin on the first day although they need each other? (Ticket 5)</li><li>Is somebody planned twice on the same day? (Ticket 2)</li><li>Does anything have to dry, be delivered or be approved? Is it in there? (Ticket 3)</li><li>Which path is critical, and does it sound plausible? (Tickets 1 and 4)</li><li>Where is money being spent on speed, and is that critical? (Ticket 4)</li><li>How large is the reserve, and who knows about it?</li></ol>
<p><b>To the people:</b> "Look at your three tasks. What do you need before you can begin?" That finds more than all the others together.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
