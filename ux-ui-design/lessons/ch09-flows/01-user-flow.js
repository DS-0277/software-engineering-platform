window.LESSONS.push({
  id: 'user-flow',
  title: 'The user flow',
  summary: 'Every step from the need to the goal.',
  sections: [
    {
      heading: 'From rooms to ways',
      html: `
<p>The site map is the floor plan. A <b>user flow</b> is the way of one person through the house: from a need to a goal. "I want to go home" to "I'm holding a ticket".</p>
<p>It's drawn with four or five symbols:</p>
<div class="tbl"><table><tr><th>Symbol</th><th>Meaning</th></tr><tr><td>Rounded box</td><td>Start or end</td></tr><tr><td>Box</td><td>A screen: somebody sees something</td></tr><tr><td>Dashed box or diamond</td><td>A question or decision with at least two ways out</td></tr><tr><td>Box of another colour</td><td>The system does something by itself</td></tr><tr><td>Arrow</td><td>What follows, with a word on it ("yes", "full")</td></tr></table></div>
`
    },
    {
      heading: 'The happy path first',
      html: `
<p>The <b>happy path</b> is the way on which everything succeeds. Draw it first, and quite roughly. Then ask at every box:</p>
<ul><li><b>What does the person know here,</b> and what do they have to know?</li><li><b>What do they decide?</b> No decision? Then perhaps the box isn't needed.</li><li><b>How did they get here?</b> From the start page, from a message, from a search engine?</li></ul>
<p>User flow and user journey map often get mixed up. The <b>journey map</b> shows the whole experience, with feelings, over days and outside the product too. The <b>user flow</b> shows only the steps <b>inside</b> the product, but precisely.</p>
`
    },
    {
      heading: 'Good flows',
      html: `
<ol><li><b>One</b> person, <b>one</b> goal. "All users, all functions" becomes a plate of spaghetti.</li><li>The start is a <b>need</b>, not "opens the app".</li><li>Every question has at least two ways out.</li><li>No box from which nothing leads on, unless it's an end.</li><li>Words on the boxes that Bea would understand too.</li></ol>
`,
      tip: 'Draw it on paper with sticky notes for the boxes. You\'ll move them at least three times.'
    }
  ],
  exercises: [
    {
      id: 'user-flow-1',
      title: 'Build the happy path',
      instructions: `<p>Marek wants to buy tickets to Tern for the family. The boxes are there, the lines are missing. Connect them in a sensible order.</p>`,
      kind: 'flow',
      flow: `need start "The family wants to go to Tern"
date screen "Choose the day"
time screen "Choose the sailing"
who screen "Who's travelling?"
sum screen "Check the price"
pay screen "Pay"
done end "Tickets on the phone"`,
      add: false, lock: ['need', 'date', 'time', 'who', 'sum', 'pay', 'done'],
      goals: [
      { t: 'From the need, you reach the tickets', f: function (s, h) { return (h.reach('need', 'done')); } },
      { t: 'Nobody gets stuck, and no box is left over', f: function (s, h) { return (!h.dead.length && !h.lost.length); } },
      { t: 'The day comes before the sailing', f: function (s, h) { return (h.reach('date', 'time') && !h.reach('time', 'date')); } },
      { t: 'They see the price before they pay', f: function (s, h) { return (h.link('sum', 'pay')); } }
    ],
      hint: 'Click a box, "Draw a line from here", then click the next one.',
      solution: `need > date
date > time
time > who
who > sum
sum > pay
pay > done`
    },
    {
      id: 'user-flow-2',
      title: 'User flow, journey map or site map?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['User flow', 'Journey map', 'Site map'],
      items: [
      { text: '"After paying, the ticket appears"', bucket: 'User flow', why: 'A step in the product.' },
      { text: '"At the pier, Leila is freezing and furious"', bucket: 'Journey map', why: 'Feelings, outside the app.' },
      { text: '"Dogs belong under What you can take"', bucket: 'Site map', why: 'What\'s under what.' },
      { text: '"If the ferry\'s full, it offers the next one"', bucket: 'User flow', why: 'A branch in the way.' },
      { text: '"Two days before, Marek reads a travel blog"', bucket: 'Journey map', why: 'Long before the product.' },
      { text: '"Help has three subpages"', bucket: 'Site map', why: 'The floor plan.' }
    ]
    },
    {
      id: 'user-flow-3',
      title: 'The first box',
      instructions: `<p>What's a good start for a user flow?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Opens the app"', why: 'Why? Without a reason you can\'t check whether the way suits it.' },
      { text: '"Henrik\'s appointment at the eye doctor\'s is at 11"', why: 'From this, you know when Henrik has to be there and what Henrik needs.' },
      { text: '"Start page"', why: 'That\'s a screen, not a person.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a user flow begin with?', options: ['A person\'s need', 'The start page', 'The login, since without it nothing at all is possible'], answer: 0, explain: 'Then you can check whether the way leads to the goal.' },
    { q: 'What\'s the "happy path"?', options: ['The way with the fewest colours', 'The way on which the company earns the most', 'The way on which everything goes well'], answer: 2, explain: 'It gets drawn first. The other ways come after that.' },
    { q: 'How does a user flow differ from a journey map?', options: ['It\'s the same thing, only the name is more modern', 'It shows only the steps inside the product', 'It shows the feelings'], answer: 1, explain: 'The journey map shows the whole experience.' }
  ],
  project:
  {
    id: 'user-flow-p',
    title: 'A flow from your everyday life',
    instructions: `<p>Draw the user flow of something that you did in an app today (transfer money, order food).</p>`,
    kind: 'decision',
    prompts: [{ label: 'The person\'s need', placeholder: '...', rows: 4 }, { label: 'The boxes in order', placeholder: '...', rows: 4 }, { label: 'Which box contained no decision?', placeholder: '...', rows: 4 }, { label: 'How many steps would the shortest possible way have?', placeholder: '...', rows: 4 }],
    checklist: ['The start is a need, the end a result', 'I used the right symbols on paper'],
    model: `<p><b>Need:</b> I owe Jo $14 for the pizza.</p>
<p><b>Boxes:</b> code, overview, "Transfer", choose recipient, amount, purpose, check, confirm with fingerprint, "Done", back to the overview. Ten.</p>
<p><b>No decision:</b> overview (I knew where I was going) and "Done", which I had to close with "OK".</p>
<p><b>Shortest:</b> Jo's name, amount, fingerprint. Three.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
