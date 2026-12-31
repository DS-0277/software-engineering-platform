window.LESSONS.push({
  id: 'who-harmed',
  title: 'Who could be harmed?',
  summary: 'Thinking it through before launch.',
  sections: [
    {
      heading: 'A kind idea',
      html: `
<p>Mai has an idea: "Share your trip!" Friends see in the app who's on which ferry. Meeting on board, how nice. Everybody's enthusiastic.</p>
<p>Then Bea says quietly: "And if somebody has run away from somebody?" Silence. Nobody in the room had thought of that. Not because they're bad people, but because everything has always gone well for them.</p>
`
    },
    {
      heading: 'The risk workshop',
      html: `
<p>An hour, before the first line of code. Four rounds:</p>
<ol><li><b>Who's affected?</b> Not only users: those standing next to them, staff, children, competitors, the neighbours at the harbour.</li><li><b>What could go wrong?</b> Three questions help: <i>What if it's misused on purpose? What if it fails? What if it's a gigantic success?</i></li><li><b>How bad, how likely?</b> Bad and unlikely still counts. A life weighs more than a percentage.</li><li><b>What do we do?</b> Leave it out, redesign it, protect it, or watch it. With a name and a date.</li></ol>
<p>Whoever's missing in the room should be brought in: people who have experienced something like that, or an advice centre.</p>
`
    },
    {
      heading: 'What can go wrong: a list to look through',
      html: `
<div class="tbl"><table><tr><th>Kind of harm</th><th>Question</th><th>At Lantern Ferries</th></tr><tr><td><b>Body and safety</b></td><td>can somebody get hurt?</td><td>a wrong pier in the storm</td></tr><tr><td><b>Money</b></td><td>can somebody lose money?</td><td>bought twice</td></tr><tr><td><b>Exclusion</b></td><td>who can't take part?</td><td>ticket only with a smartphone</td></tr><tr><td><b>Privacy</b></td><td>what gets out?</td><td>who travels when</td></tr><tr><td><b>Dignity</b></td><td>who's shown up?</td><td>"Reduced fare: benefits" in large letters on the ticket</td></tr><tr><td><b>Society</b></td><td>what if everybody does it?</td><td>Tern full of day trippers, Ines can't find a flat</td></tr></table></div>
`
    },
    {
      heading: 'The opposite of a villain',
      html: `
<p>Think about the person who has the <b>worst day</b> of their life while using your product. The ferry to the funeral. "Have fun on your trip!" with confetti. A neutral sentence costs nothing: "Have a safe journey."</p>
<p>Birthdays, memories ("Your year in pictures!"), pregnancy, "Invite your family!": everywhere that you assume somebody's happy, there's somebody who isn't.</p>
`,
      tip: 'Invent a "nasty person" for the workshop: an ex, a thief, a bored teenager. Give them your design and ask: "What would you do with it?" It\'s fun, and you\'ll find everything.'
    }
  ],
  exercises: [
    {
      id: 'who-harmed-1',
      title: 'The risk workshop',
      instructions: `<p>Notes for the feature "Share your trip". Move them to the right column: leave it out, redesign it, or watch it.</p>`,
      kind: 'wall',
      notes: `n1 | Everybody sees all trips automatically | peach | default setting
n2 | Trips stay stored for two years | butter | with names
n3 | Friends see the exact position on board | blush | live
n4 | You can invite one person to one trip by link | mint | valid until arrival
n5 | Under 16: switched off | sky | with an explanation
n6 | How many trips are shared? How many reports come in? | sky | every month
n7 | A button "Stop sharing" on the ticket | mint | one tap`,
      groups: ['Leave it out', 'This way instead', 'Watch after launch'], fixed: true,
      goals: [
      { t: 'The three dangerous ideas are out', f: function (s, h) { return (['n1', 'n2', 'n3'].every(function (i) { return h.of(i) === 'Leave it out'; })); } },
      { t: 'The three safe solutions are in the middle', f: function (s, h) { return (['n4', 'n5', 'n7'].every(function (i) { return h.of(i) === 'This way instead'; })); } },
      { t: 'The numbers are being watched', f: function (s, h) { return (h.of('n6') === 'Watch after launch'); } }
    ],
      hint: 'Automatic, stored for a long time, live: that\'s what makes it dangerous. One person, one trip, one tap to stop: that\'s what makes it safe.',
      solution: `n1 n2 n3 -> Leave it out
n4 n5 n7 -> This way instead
n6 -> Watch after launch`
    },
    {
      id: 'who-harmed-2',
      title: 'Unlikely, but terrible',
      instructions: `<p>"That affects perhaps one in 10,000 passengers." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"With 1,100 a day, that\'s somebody every nine days. What does it cost us to build it safely?"', why: 'Calculate it in people.' },
      { text: '"Then we\'ll never be able to build anything again."', why: 'Oh yes, you will: with one link for one trip.' },
      { text: '"Then we can ignore it."', why: 'With 1,100 passengers a day, that\'s one person every nine days.' }
    ],
      answer: 0
    },
    {
      id: 'who-harmed-3',
      title: 'Which kind of harm?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Privacy', 'Exclusion', 'Dignity', 'Safety'],
      items: [
      { text: 'The app shows when a flat is empty', bucket: 'Privacy', why: 'Who sees it?' },
      { text: 'The machine no longer takes cash', bucket: 'Exclusion', why: 'Who can\'t take part?' },
      { text: '"REDUCED FARE" in red, for all to see in the queue', bucket: 'Dignity', why: 'Who\'s shown up?' },
      { text: 'The pier shown is out of date in the storm', bucket: 'Safety', why: 'People run to the wrong place.' },
      { text: 'Booking only in English', bucket: 'Exclusion', why: 'Who can\'t take part?' },
      { text: 'The staff can see all the trips of their neighbours', bucket: 'Privacy', why: 'Who\'s allowed to look?' }
    ]
    }
  ],
  quiz: [
    { q: 'Whom do you think of in a risk workshop?', options: ['Only the paying users', 'Also those who stand beside them, and those who\'d misuse it', 'The lawyers, since they have to answer for it if something should happen after the launch'], answer: 1, explain: 'Not everybody affected uses the product.' },
    { q: '"It only affects one in 10,000." What do you do first?', options: ['Calculate how many people that is, and how bad it would be', 'Cross it off the list', 'Wait for the first complaint'], answer: 0, explain: 'With 1,100 a day, one every nine days.' },
    { q: 'Which default setting do you choose for "Share your trip"?', options: ['On for everybody, because otherwise nobody discovers the feature and the work was for nothing', 'On for everybody over 18', 'Off. Whoever wants it shares one trip with one person'], answer: 2, explain: 'What could be dangerous is only switched on by the person.' }
  ],
  project:
  {
    id: 'who-harmed-p',
    title: 'Your risk workshop',
    instructions: `<p>Go through the four rounds for one feature of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The feature in one sentence, and who it was made for', placeholder: '...', rows: 4 }, { label: 'Who else is affected?', placeholder: '...', rows: 4 }, { label: 'What if it\'s misused, fails, or is a gigantic success?', placeholder: '...', rows: 4 }, { label: 'The worst of these: how bad, how likely, in people?', placeholder: '...', rows: 4 }, { label: 'What do you change, what do you leave out, what do you watch?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve thought of somebody who\'s having the worst day of their life'],
    model: `<p><b>"The list of the forgetful":</b> who's forgotten the bin how often.</p>
<p><b>Affected:</b> Mrs Petrov after the operation. Somebody who's depressed. The children.</p>
<p><b>Misused:</b> a printout in the staircase. <b>Success:</b> the landlord wants it for terminating contracts.</p>
<p><b>Worst:</b> shame, very likely.</p>
<p><b>Change:</b> no list. Only "Help wanted for Thursday". <b>Watch:</b> does the tone in the comments change?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
