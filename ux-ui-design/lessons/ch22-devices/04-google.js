window.LESSONS.push({
  id: 'google',
  title: 'Google\'s way',
  summary: 'Material 3 Expressive, back, and colour from the user.',
  sections: [
    {
      heading: 'Another house, other customs',
      html: `
<p>On Android, Kaya's iPhone version feels just as foreign. There, "back" is a gesture of the whole system, from <b>both</b> edges. The colours come from the person's wallpaper. And the most important action often floats at the bottom right.</p>
<p>Google's rulebook is <b>Material Design</b>, now in its third version. Since 2025 there's <b>Material 3 Expressive</b>: larger shapes, livelier motion, stronger emphasis on the main thing.</p>
`
    },
    {
      heading: 'Colours from the person',
      html: `
<p>With <b>dynamic colour</b>, Android takes colours from the wallpaper and creates a whole palette from them, with guaranteed contrast. Leila's app may be green, Marek's violet. That works because Material thinks in <b>roles</b>: <code>primary</code>, <code>surface</code>, <code>on-surface</code> (Chapter 15: names by job!).</p>
<p>You decide: join in entirely, or keep the brand colour and take over only the neutral ones. For Lantern Ferries: teal stays, the surfaces adapt.</p>
`
    },
    {
      heading: 'What\'s different from the iPhone',
      html: `
<div class="tbl"><table><tr><th></th><th>iPhone</th><th>Android</th></tr><tr><td>Back</td><td>button top left, swipe from the left</td><td>gesture from both edges, arrow</td></tr><tr><td>Main action</td><td>in the bar or at the bottom</td><td>often a floating button</td></tr><tr><td>Smallest target</td><td>44</td><td>48</td></tr><tr><td>Font</td><td>San Francisco</td><td>Roboto, Google Sans</td></tr><tr><td>Colours</td><td>brand or system</td><td>can come from the wallpaper</td></tr><tr><td>Devices</td><td>few sizes</td><td>very many sizes, folding ones, old ones</td></tr></table></div>
`
    },
    {
      heading: 'One design or two?',
      html: `
<p>A middle way has proved its worth: <b>the same content, words, order, icons and colours. But back, date picker, sharing, sheets and font come from the system.</b> With tools such as Flutter, React Native or Kotlin Multiplatform, ask early what they bring along. You'll find how they're built in the Frameworks course.</p>
`,
      tip: 'Borrow the "other" phone for a week. If you\'ve only ever used an iPhone, you\'ll design Android wrong, and the other way round.'
    }
  ],
  exercises: [
    {
      id: 'google-1',
      title: 'iPhone or Android?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['iPhone', 'Android'],
      items: [
      { text: '"‹ Tickets" at the top left with the name of the page before', bucket: 'iPhone', why: 'With a name.' },
      { text: 'Back gesture from the right edge as well', bucket: 'Android', why: 'From both edges.' },
      { text: 'A floating button at the bottom right', bucket: 'Android', why: 'FAB.' },
      { text: 'SF Symbols', bucket: 'iPhone', why: 'Apple\'s icons.' },
      { text: 'Colours from the wallpaper', bucket: 'Android', why: 'Dynamic colour.' },
      { text: 'Text sizes called Large Title and Body, with 17 points', bucket: 'iPhone', why: 'Dynamic Type.' }
    ]
    },
    {
      id: 'google-2',
      title: 'Budget for one app only',
      instructions: `<p>Two complete designs, or one?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One, with a list "What comes from the system on each side"', why: 'Content the same, customs different.' },
      { text: 'One, exactly like the iPhone everywhere', why: 'Half of the passengers are guests in their own house.' },
      { text: 'Two, everything drawn twice', why: 'Twice the work, and they drift apart.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does dynamic colour do on Android?', options: ['It changes with the time of day', 'It takes the colours from the person\'s wallpaper', 'It makes every app look different after each start so that it doesn\'t get boring'], answer: 1, explain: 'And checks the contrast.' },
    { q: 'What\'s a floating button (FAB) for?', options: ['For all actions of a page', 'For the way back to the start', 'For the one most important action of a page'], answer: 2, explain: 'Never several.' },
    { q: 'One app for both systems. What comes from the system on each side?', options: ['Back, date picker, sharing, sheets', 'The words and their order', 'The whole design, so that nothing reminds people of the brand on either side'], answer: 0, explain: 'Content the same, customs different.' }
  ],
  project:
  {
    id: 'google-p',
    title: 'The same page twice',
    instructions: `<p>Draw a page of your project for the iPhone and for Android.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page?', placeholder: '...', rows: 4 }, { label: 'What\'s the same?', placeholder: '...', rows: 4 }, { label: 'What\'s different: back, main action, font, sheets?', placeholder: '...', rows: 4 }, { label: 'Does the colour come from the brand or from the person?', placeholder: '...', rows: 4 }, { label: 'What did somebody with the other phone say?', placeholder: '...', rows: 4 }],
    checklist: ['I tried both systems for at least ten minutes'],
    model: `<p><b>"This week".</b></p>
<p><b>Same:</b> order, names, colours of the bins, words.</p>
<p><b>Different:</b> iPhone: large title, "+" at the top right. Android: arrow and title beside each other, floating button "Swap".</p>
<p><b>Colour:</b> moss stays, surfaces from the person.</p>
<p><b>Sam (Android):</b> "On your drawing for me, 'Back' had a name. That's not how mine does it."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
