window.LESSONS.push({
  id: 'figma-prototype',
  title: 'Prototypes in Figma',
  summary: 'Clickable, with overlays, conditions and motion.',
  sections: [
    {
      heading: 'From pictures to an experience',
      html: `
<p>In Chapter 12, you linked wireframes and tested them. In Chapter 16, you made mockups. Put the two together, and you get a <b>high-fidelity prototype</b>: it looks and reacts almost like the finished app. Nothing is programmed. You show it to Grace, test with Marek, and give it to Theo to feel.</p>
`
    },
    {
      heading: 'What a prototype is made of',
      html: `
<div class="tbl"><table><tr><th></th><th>What you decide</th><th>Example</th></tr><tr><td><b>Start point</b></td><td>where the test begins</td><td>"Flow 1: buy a ticket"</td></tr><tr><td><b>Trigger</b></td><td>tap, drag, hover, after a time</td><td>on tap</td></tr><tr><td><b>Action</b></td><td>go to, open overlay, back, scroll to, change a variable</td><td>open overlay "Included"</td></tr><tr><td><b>Motion</b></td><td>instant, dissolve, push, <b>smart animate</b></td><td>push to the left, 250 ms, ease out</td></tr></table></div>
<p><b>Smart animate</b> compares two frames: what has the same <b>name</b> in both moves from here to there. That's why clean layer names pay off here too.</p>
`
    },
    {
      heading: 'Remember, calculate, decide',
      html: `
<p>With variables, a prototype can remember something: "+" increases <code>people</code> by 1, the price shows <code>people × 18</code>, and with <b>conditions</b> the way forks: "If <code>people</code> is greater than 9, go to 'Full'". That saves dozens of screens. But stop in good time: if you're calculating for longer than you're designing, code is the better prototype.</p>
<p>Figma also has an area for longer motion with a timeline, <b>Figma Motion</b>. It was still in beta in December 2026.</p>
`
    },
    {
      heading: 'How real should it be?',
      html: `
<p>As real as the question demands (Chapter 12). For "Do people find the bicycles?", wireframes are enough. High fidelity pays off for questions about <b>trust, understanding and feeling</b>, for presentations and for handover.</p>
<p>And beware of the "Looks finished, so it is finished" effect: always say aloud, "<b>This is a picture you can click. Building it takes six weeks.</b>"</p>
<div class="home-box"><b>In Figma</b><p>Change to the tab <b>"Prototype"</b> at the top right. Drag the little blue circle from a button to another frame. Then the play symbol. With "Share prototype", you get a link for the test.</p></div>
`,
      tip: 'Always build the way back too. In a test, everybody presses "back" sooner or later, and if nothing happens there, you\'re testing your prototype instead of your idea.'
    }
  ],
  exercises: [
    {
      id: 'figma-prototype-1',
      title: 'Link the mockups',
      instructions: `<p>Three finished screens, no links. Connect them: from the list to Alder, from there by the button to the ticket, back with the arrow, and with "Done" to the start.</p>`,
      kind: 'frame',
      design: `home frame w=300 pad=16 gap=12 title="Home"
  t text "Where to?" size=24 weight=700
  a button "Alder, $12" kind=second w=fill
alder frame w=300 pad=16 gap=12 title="Alder"
  z icon name=back alt="Back"
  u text "Alder, 09:40" size=22 weight=700
  y button "Pay $12" kind=main w=fill
done frame w=300 pad=16 gap=12 title="Ticket"
  d text "Your ticket: LF-4827" size=20 weight=700
  e button "Done" kind=second w=fill`,
      can: { a: ['to'], z: ['to'], y: ['to'], e: ['to'] },
      goals: [
      { t: '"Alder" leads to the page Alder', f: function (s, h) { return (h.p('a', 'to') === 'alder'); } },
      { t: '"Pay" leads to the ticket', f: function (s, h) { return (h.p('y', 'to') === 'done'); } },
      { t: 'The arrow leads back', f: function (s, h) { return (h.p('z', 'to') === 'home' || h.p('z', 'to') === 'back'); } },
      { t: '"Done" leads to the start', f: function (s, h) { return (h.p('e', 'to') === 'home'); } }
    ],
      hint: 'Choose the button, then under "Leads to" the screen.',
      solution: `a to=alder
z to=home
y to=done
e to=home`
    },
    {
      id: 'figma-prototype-2',
      title: 'Which action?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Go to', 'Overlay', 'Back', 'Change a variable'],
      items: [
      { text: 'From the list to the page of the island', bucket: 'Go to', why: 'One screen deeper.' },
      { text: '"What\'s included?" over the page', bucket: 'Overlay', why: 'Remains visible behind it.' },
      { text: 'The arrow at the top left', bucket: 'Back', why: 'To wherever one came from.' },
      { text: '"+" for the number of passengers', bucket: 'Change a variable', why: 'Counts.' },
      { text: 'The question "Really cancel?"', bucket: 'Overlay', why: 'Dialog on top.' },
      { text: '"Done" leads to the start page', bucket: 'Go to', why: 'Another screen.' }
    ]
    },
    {
      id: 'figma-prototype-3',
      title: 'Grace is thrilled: "Great, then we\'ll go live tomorrow!"',
      instructions: `<p>The prototype looks perfect. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"It\'s a clickable picture. No payment, no real sailings behind it. Theo\'s estimate is six weeks."', why: 'Clear and friendly.' },
      { text: 'Make it look worse next time', why: 'Possible with wireframes, but the explanation\'s missing.' },
      { text: '"Yes, it\'s nearly finished!"', why: 'And tomorrow Theo gets angry calls.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What makes a prototype "high fidelity"?', options: ['It\'s written in code', 'It looks and reacts almost like the finished product', 'It has more than twenty screens, and each one can be reached from each of the others'], answer: 1, explain: 'Mockups with links, overlays and motion.' },
    { q: 'What does smart animate need to work well?', options: ['Parts with the same name in both frames', 'A paid plan', 'The same colours in both frames, because otherwise it can\'t recognise which part is which'], answer: 0, explain: 'It moves what\'s called the same.' },
    { q: 'When does code make the better prototype?', options: ['As soon as there\'s more than one screen', 'Never', 'When you need a lot of calculation, real data or real typing'], answer: 2, explain: 'If you\'re calculating longer than designing.' }
  ],
  project:
  {
    id: 'figma-prototype-p',
    title: 'Your high-fidelity prototype',
    instructions: `<p>Link three to five mockups of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question that the prototype should answer', placeholder: '...', rows: 4 }, { label: 'The screens and links: from, trigger, to', placeholder: '...', rows: 4 }, { label: 'Which overlays, which motion?', placeholder: '...', rows: 4 }, { label: 'What does it remember? Do you need variables?', placeholder: '...', rows: 4 }, { label: 'What have you deliberately not built?', placeholder: '...', rows: 4 }],
    checklist: ['Every page has a way back'],
    model: `<p><b>Question:</b> Do people trust the swap?</p>
<p><b>Links:</b> Tonight, tap "Swap", overlay "With whom?", tap "Alex", Sent. Back arrow everywhere.</p>
<p><b>Motion:</b> the overlay from below, 250 ms.</p>
<p><b>Remembers:</b> the name chosen.</p>
<p><b>Not built:</b> that Alex says no. I'll say it in the test.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
