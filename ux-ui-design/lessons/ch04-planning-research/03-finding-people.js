window.LESSONS.push({
  id: 'finding-people',
  title: 'Finding participants',
  summary: 'Who, how many, and who gets left out.',
  sections: [
    {
      heading: 'Not just anybody',
      html: `
<p>The easiest people to find are your colleagues, your friends and the people who like filling in forms. For Lantern Ferries, that would be: young, in town, good with phones. Then you design for them, and wonder why Henrik goes to the window.</p>
<p>So first write down <b>who</b> you need. Not age and income, but <b>behaviour</b>:</p>
<ul><li>travels every week / once a year</li><li>buys on the phone / at the window</li><li>travels alone / with children</li><li>needs help with seeing, hearing, moving or reading</li></ul>
`
    },
    {
      heading: 'How many?',
      html: `
<p>For conversations and tests, the number is surprisingly small:</p>
<ul><li><b>5 people per group</b> in a usability test find most of the big problems. (The calculation behind it goes back to Nielsen and Landauer, 1993.)</li><li><b>5 to 8 people per group</b> in interviews. After that, the stories begin to repeat. When nobody tells you anything new, it's enough.</li><li><b>Counting</b> needs many: for a rough percentage, about 100 answers. With 100, a result of 50% still means "somewhere between 40 and 60".</li></ul>
<p>Per <b>group</b>! Leila and Marek have different problems. Five commuters tell you nothing about families.</p>
`
    },
    {
      heading: 'Who\'s missing?',
      html: `
<p>Look at your list and ask: <b>who can't be on it, because of the way I searched?</b></p>
<ul><li>You recruited through the app: those who gave up on the app are missing.</li><li>You invited people for 2 p.m. to the third floor: people who work are missing, and those in a wheelchair, if there's no lift.</li><li>You asked in English: Sophea's parents are missing.</li></ul>
<p>So look on several paths: a note at the window, the ferry itself, the hospital, the club for blind people on Rowan, the café on Tern.</p>
<p>And always include people who find it <b>hard</b>. They show you problems that everyone has a little, and they have a lot.</p>
`
    },
    {
      heading: 'The screening questions',
      html: `
<p>With a few questions, you find out who fits. Ask so that nobody can guess the "right" answer:</p>
<ul><li>Weak: "Do you travel regularly with Lantern Ferries?" (Everybody says yes, there's a voucher.)</li><li>Better: "How did you last get to one of the islands, and when?"</li></ul>
`,
      tip: 'Invite one more than you need. Somebody is always ill, late or on the wrong ferry.'
    }
  ],
  exercises: [
    {
      id: 'finding-people-1',
      title: 'Whom do you invite?',
      instructions: `<p>You have eight places: four people who commute and four who come for the first time. Some notes don't fit at all. Look closely, and don't leave anybody out just because it's easier.</p>`,
      kind: 'wall',
      notes: `a | Leila, 34, five trips a week, phone | butter
b | Theo's sister, 29, likes to help | sky | has never been on a ferry and doesn't plan to
c | Olu, 45, teacher on Rowan, travels daily, uses a wheelchair | butter
d | Marek, 41, first visit, two children | mint
e | Grace's neighbour, 60, "I know your problems!" | sky | hasn't used a ferry for 20 years
f | Henrik, 74, weekly to the doctor in town, sees badly | butter
g | Ana and Luis, 67 and 70, first visit, speak little English | mint
h | Jo, 22, first visit, books everything on the phone | mint
i | Priya's assistant, 26 | sky | knows the whole redesign
k | Sam, 38, builder, 6 a.m. ferry with tools, buys at the machine | butter
l | Kim, 31, first visit, deaf | mint`,
      groups: ['Regulars', 'First visit', 'Not this time'], fixed: true,
      goals: [
      { t: 'Four regulars, with different habits', f: function (s, h) { return ((h.groups['Regulars'] || []).slice().sort().join('') === 'acfk'); } },
      { t: 'Four people on their first visit', f: function (s, h) { return ((h.groups['First visit'] || []).slice().sort().join('') === 'dghl'); } },
      { t: 'Three don\'t fit, and you can say why', f: function (s, h) { return ((h.groups['Not this time'] || []).slice().sort().join('') === 'bei'); } }
    ],
      hint: 'Look at behaviour: who really travels? And who knows too much already?',
      solution: `a c f k -> Regulars
d g h l -> First visit
b e i -> Not this time`
    },
    {
      id: 'finding-people-2',
      title: 'The quickest way',
      instructions: `<p>Priya offers: "I can send the invitation to our 4,000 newsletter readers." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, newsletter readers are useless."', why: 'They\'re passengers too. They just aren\'t all of them.' },
      { text: '"Perfect, then we have everybody."', why: 'You have those who like the company enough to read its newsletter.' },
      { text: '"Yes, for some of the places. For the rest, I\'ll go to the pier."', why: 'Use the easy way and close its gap.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which description of a group helps most?', options: ['Women and men from 30 to 45 with a medium income', 'People who buy at the pier, minutes before departure', 'People who are interested in ferries'], answer: 1, explain: 'Behaviour tells you what they need. Age rarely does.' },
    { q: 'You test with five commuters. What do you know about families?', options: ['Practically nothing', 'Most of it, since five people are enough', 'About half'], answer: 0, explain: 'Five per group. Families are another group.' },
    { q: 'You recruit through the app. Who\'s missing for certain?', options: ['People with old phones', 'Commuters who travel every day', 'Those who gave up on the app'], answer: 2, explain: 'And they would be the most interesting ones.' },
    { q: 'When have you done enough interviews?', options: ['After exactly eight', 'When the stories repeat and nothing new comes', 'When the budget is used up'], answer: 1, explain: 'For interviews it\'s usually between five and eight per group.' }
  ],
  project:
  {
    id: 'finding-people-p',
    title: 'Your list of participants',
    instructions: `<p>You're testing a new ticket machine for the town's buses. Whom do you need?</p>`,
    kind: 'decision',
    prompts: [{ label: 'Two groups, described by behaviour', placeholder: '...', rows: 4 }, { label: 'How many from each, and why this number?', placeholder: '...', rows: 4 }, { label: 'Three ways to find them', placeholder: '...', rows: 4 }, { label: 'Who\'s still missing, although you used all three?', placeholder: '...', rows: 4 }, { label: 'Two screening questions that don\'t give away the right answer', placeholder: '...', rows: 4 }],
    checklist: ['I included somebody who finds machines difficult', 'My groups aren\'t just age groups'],
    model: `<p><b>Groups:</b> people who buy a ticket several times a week; people who last took a bus more than a year ago.</p>
<p><b>Number:</b> five each. More would mostly repeat, and I'd rather do a second round.</p>
<p><b>Ways:</b> at stop 4 in the morning, the notice board at the language school, the advice centre for people with disabilities.</p>
<p><b>Missing:</b> those who only travel at night. I'd ask the drivers.</p>
<p><b>Questions:</b> "How did you get to work or to town yesterday?" and "When did you last buy a ticket for anything from a machine?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
