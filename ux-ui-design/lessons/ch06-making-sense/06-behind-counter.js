window.LESSONS.push({
  id: 'behind-counter',
  title: 'Behind the counter',
  summary: 'The people and systems the passenger never sees.',
  sections: [
    {
      heading: 'Why the sign came too late',
      html: `
<p>On the windy morning, the passengers saw a hand-written sign at 09:20. The decision had been made at 07:05. What happened in between can't be seen on Marek's or Leila's map. For that, you need a second picture, one that shows the <b>backstage</b> as well: the <b>service blueprint</b>.</p>
<p>It has layers, with lines between them:</p>
<ul><li><b>Customer actions:</b> what the passenger does</li><li><i>line of interaction</i></li><li><b>Front stage:</b> people and screens the passenger meets</li><li><i>line of visibility</i></li><li><b>Backstage:</b> what employees do unseen</li><li><b>Support:</b> systems, rules, other companies</li></ul>
`
    },
    {
      heading: 'What you find with it',
      html: `
<ul><li><b>Waiting points:</b> where's the news lying around? (With Bea, because people are at the window.)</li><li><b>Single points:</b> what depends on one person or one password?</li><li><b>Copies:</b> what's typed twice or written by hand?</li><li><b>Contradictions:</b> two places that say different things at the same time.</li></ul>
<p>And the conclusion is often one that nobody expected from a designer: "<b>The most important button of this project is one for Sunil.</b>" One tap at 07:05, and website, app, board and window know it at the same moment.</p>
`,
      tip: 'Follow one single piece of news on its way through the company, minute by minute. That\'s quicker than drawing the whole company, and you\'ll find the same things.'
    }
  ],
  exercises: [
    {
      id: 'behind-counter-1',
      title: 'One button for Sunil',
      instructions: `<p>Today, the news passes through many hands. Rebuild the way: after Sunil's decision, the system should tell the app, the website and the window <b>directly</b>. Whoever is on the way gets a message at the end.</p>`,
      kind: 'flow',
      flow: `sunil start "07:05 Sunil decides"
phone system "Phones the window"
bea system "Bea writes a sign"
priya system "Priya edits the website"
know end "Passengers know"
sunil > phone
phone > bea
bea > priya
priya > know "09:30"`,
      types: ['screen', 'system', 'end'],
      goals: [
      { t: 'Three steps at most lie between the decision and the passengers', f: function (s, h) { return (h.shortest('sunil', 'know') <= 3); } },
      { t: 'Priya\'s password isn\'t needed any more', f: function (s, h) { return (!h.has('priya') || !h.ways('sunil').some(function (w) { return w.indexOf('priya') >= 0; })); } },
      { t: 'The app and the window (or Bea) find out too', f: function (s, h) { return (h.any(/app/i).length > 0 && h.any(/window|bea/i).length > 0 && h.any(/app/i).every(function (i) { return h.reach('sunil', i); })); } },
      { t: 'Nothing hangs in the air', f: function (s, h) { return (!h.dead.length && !h.lost.length); }, keep: true }
    ],
      hint: 'Remove what isn\'t needed. Then a screen "Sunil presses one button", and from there lines to "App and website" and "Window".',
      solution: `remove phone
remove bea
remove priya
button screen "One button: Puffin cancelled"
app system "App, website and board change"
window system "Bea sees it at the window"
sunil > button
button > app
button > window
app > know "07:06"
window > know`
    },
    {
      id: 'behind-counter-2',
      title: 'Which layer?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Passenger', 'Front stage', 'Backstage', 'Support'],
      items: [
      { text: 'Shows the ticket at the gate', bucket: 'Passenger', why: 'What the customer does.' },
      { text: 'The crew member who scans it', bucket: 'Front stage', why: 'Visible to the passenger.' },
      { text: 'The person who counts the money in the evening', bucket: 'Backstage', why: 'Works for the service, unseen.' },
      { text: 'The company that handles the card payments', bucket: 'Support', why: 'Another firm, but without it nothing works.' },
      { text: 'The board with the times', bucket: 'Front stage', why: 'Seen by everyone.' },
      { text: 'The rule that the Puffin stays in the harbour from force 8 on', bucket: 'Support', why: 'Rules belong here as well.' },
      { text: 'Sunil\'s decision in the morning', bucket: 'Backstage', why: 'Made behind the line of visibility.' }
    ]
    },
    {
      id: 'behind-counter-3',
      title: 'Whom do you invite?',
      instructions: `<p>You're drawing the blueprint for refunds. Who has to be there?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Grace alone, since Grace knows the company', why: 'Grace knows how it should be.' },
      { text: 'Only the design team, it\'s a design tool', why: 'Then half the boxes are guesses.' },
      { text: 'Bea, somebody from accounting, and Theo', why: 'Everyone knows a layer that the others have never seen.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What separates the front stage from the backstage?', options: ['The line of visibility', 'The line of interaction', 'The entrance to the harbour'], answer: 0, explain: 'Below it, everything happens that the passenger doesn\'t see.' },
    { q: 'What can a service blueprint show that a journey map can\'t?', options: ['The mood of the passengers at every step', 'Why something arrives late or wrong', 'How pretty the app is'], answer: 1, explain: 'The cause is often behind the counter.' },
    { q: 'Only Priya has the password for the website. What do you call that?', options: ['A security measure that shouldn\'t be touched', 'A detail that has nothing to do with design', 'A single point on which everything depends'], answer: 2, explain: 'If Priya\'s ill, no passenger finds out.' }
  ],
  project:
  {
    id: 'behind-counter-p',
    title: 'A look behind the curtain',
    instructions: `<p>Choose a small service: a pizza that's delivered, a book that's reserved, a parcel that's handed over to a neighbour. Ask somebody who works there, if you can.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The steps of the customer', placeholder: '...', rows: 4 }, { label: 'What and whom does the customer see?', placeholder: '...', rows: 4 }, { label: 'What happens unseen?', placeholder: '...', rows: 4 }, { label: 'What does it depend on (systems, rules, other firms)?', placeholder: '...', rows: 4 }, { label: 'Where\'s the news lying around, or what depends on one person?', placeholder: '...', rows: 4 }],
    checklist: ['I marked what I know and what I only suppose', 'I found at least one waiting point'],
    model: `<p><b>A reserved book.</b> <i>Customer:</i> reserves online, waits, gets a message, picks it up.</p>
<p><b>Sees:</b> website, message, shelf by the door.</p>
<p><b>Unseen:</b> somebody looks for the book on the shelf, puts a slip in it, carries it to the front. (Asked: once a day, at eleven.)</p>
<p><b>Depends on:</b> the lending system, and the volunteer who comes at eleven.</p>
<p><b>Lying around:</b> reserved at 11:15? Then the book stands on the shelf until the next day, and the website says "in progress". On Sundays, for two days.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
