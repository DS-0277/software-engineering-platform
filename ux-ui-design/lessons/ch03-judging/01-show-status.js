window.LESSONS.push({
  id: 'show-status',
  title: 'Show what is happening',
  summary: 'Status, feedback, and signs that say "you can press me".',
  sections: [
    {
      heading: 'Did it work?',
      html: `
<p>Henrik presses the button "Buy" at the ticket machine. Nothing. Henrik presses again. And again. After eight seconds, three tickets fall out.</p>
<p>The machine had worked from the first tap on. It just hadn't said so. A system should always tell people <b>what's going on</b>: quickly, at the right place, and in words they understand.</p>
<p>Three questions that every screen should be able to answer:</p>
<ol><li><b>Where am I?</b> Title, step 2 of 3, the chosen tab.</li><li><b>What just happened?</b> Added, saved, sent.</li><li><b>What's happening now?</b> Loading, waiting for the bank, 4 people before you.</li></ol>
`
    },
    {
      heading: 'Can I press this?',
      html: `
<p>Before people act, they need to <b>see</b> that they can. Designers use two words for this:</p>
<ul><li>An <b>affordance</b> is what a thing allows you to do. A handle can be pulled.</li><li>A <b>signifier</b> is the sign that shows it. The word "pull", the shadow under a button, the underline of a link.</li></ul>
<p>On a screen, everything is flat glass. So the signs do all the work. In the years of very flat design, many of them disappeared, and suddenly headings and buttons looked alike.</p>
`
    },
    {
      heading: 'Feedback in the right size',
      html: `
<p>Not every action deserves a party. Match the feedback to the action:</p>
<ul><li>Small and frequent: the switch moves, the number changes. That's enough.</li><li>Important: a short line where you're looking. "Saved."</li><li>Big and final: a whole page. "You're travelling at 09:40."</li></ul>
<p>And show it <b>where the action was</b>. A message at the top of the page isn't seen by someone who's looking at the button at the bottom.</p>
`,
      tip: 'Tap every button in your design and ask: what changes within a tenth of a second? If the answer is "nothing", you\'ve found your next task.'
    }
  ],
  exercises: [
    {
      id: 'show-status-1',
      title: 'Which parts say nothing?',
      instructions: `<p>On this ticket page, four things keep the passenger in the dark. Find them.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="After the tap on Buy"
  head text "Page" size=20 weight=700
  trip frame gap=2 pad=12 fill=card radius=12
    way text "Saltmere to Alder, 09:40" weight=600
    who text "1 adult, $12" color=soft
  pay button "Buy" w=fill fill=teal
  help text "Questions about your ticket" weight=600
  wait text "Please wait." size=13 color=soft`,
      mark: {"head":"\"Page\" doesn't answer the question \"where am I?\". \"Pay for your ticket\" would.","pay":"It was pressed and looks as if nothing had happened. People will tap again.","help":"Is that a heading or a link? Nothing shows that it can be pressed.","wait":"Wait for what, and how long? \"Your bank needs about 10 seconds\" says it."},
      fine: {"trip":"The summary is good: way, time, people and price are visible.","way":"Clear and complete.","who":"Clear and complete."}
    },
    {
      id: 'show-status-2',
      title: 'Which question is answered?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Where am I?', 'What just happened?', 'What\'s happening now?'],
      items: [
      { text: '"Step 2 of 3"', bucket: 'Where am I?', why: 'You know your place on the way.' },
      { text: '"Added to your tickets"', bucket: 'What just happened?', why: 'It confirms the last action.' },
      { text: '"4 people in front of you"', bucket: 'What\'s happening now?', why: 'It describes the current state.' },
      { text: 'The chosen tab is dark, the others are light', bucket: 'Where am I?', why: 'It shows which part you\'re in.' },
      { text: 'The heart turns red after the tap', bucket: 'What just happened?', why: 'A small, quick answer.' },
      { text: '"We\'re looking for free places ..."', bucket: 'What\'s happening now?', why: 'The system is working.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a signifier?', options: ['What a thing allows you to do, whether you see it or not', 'The sign that shows what you can do', 'A sound after pressing a button'], answer: 1, explain: 'The affordance is the possibility, the signifier is the sign for it.' },
    { q: 'A button starts a payment that takes six seconds. What must happen at once?', options: ['The button must look and behave differently', 'The payment must be finished', 'A message should appear at the top of the page'], answer: 0, explain: 'Otherwise people tap again. The result may come later, the reaction may not.' },
    { q: 'Where should "Saved" appear?', options: ['Always at the top, so that people know the place', 'In an e-mail', 'Near the place where you\'ve just saved'], answer: 2, explain: 'People look at where they\'re acting. Messages far away aren\'t seen.' },
    { q: 'A link looks like normal text. What will happen?', options: ['People find it when they need it', 'Most people never try it', 'It looks calmer and is used more often'], answer: 1, explain: 'Without a sign, there\'s no action.' }
  ],
  project:
  {
    id: 'show-status-p',
    title: 'Silent moments',
    instructions: `<p>Use a machine or an app for ten minutes and collect the moments in which it leaves you in the dark.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Moment 1: what did you do, what did you see, what would you have liked to know?', placeholder: '...', rows: 4 }, { label: 'Moment 2', placeholder: '...', rows: 4 }, { label: 'Something that looked like a button and wasn\'t, or the other way round', placeholder: '...', rows: 4 }, { label: 'Write the missing feedback for one of these moments, in one sentence', placeholder: '...', rows: 4 }],
    checklist: ['My sentence says what\'s happening, not only that something is happening', 'I know where on the screen it would appear'],
    model: `<p><b>1.</b> Sending a photo to the printer. The message "Sent" appeared, and nothing was printed. I'd have liked to know: "Printer is off".</p>
<p><b>2.</b> In the lift, I pressed 4. The light came on after two seconds. I had pressed three times.</p>
<p><b>Looked like a button:</b> the price tag in a shop app. It's only a coloured box.</p>
<p><b>Missing sentence:</b> "The printer in the hall is off. We'll print as soon as it's on."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
