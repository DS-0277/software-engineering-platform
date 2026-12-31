window.LESSONS.push({
  id: 'help-texts',
  title: 'Help in the right place',
  summary: 'Hints, labels, messages, notifications.',
  sections: [
    {
      heading: 'The manual nobody opens',
      html: `
<p>Lantern Ferries has a help page with 40 questions. Question 31: "What's the number on the back of the card?" Someone who's paying would have to leave the page, look for the help, find question 31 and come back. Nobody does.</p>
<p>Good help is <b>where the question arises, when it arises, and as short as possible</b>.</p>
`
    },
    {
      heading: 'The toolbox',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>When</th><th>Example</th></tr><tr><td><b>Label</b></td><td>always</td><td>"Card number" above the field</td></tr><tr><td><b>Hint</b> below the label</td><td>if many get it wrong</td><td>"16 digits on the front"</td></tr><tr><td><b>Placeholder</b> in the field</td><td>almost never</td><td>disappears as soon as you type</td></tr><tr><td><b>Tooltip</b>, small "?"</td><td>for the curious, never for what's needed</td><td>"Why do we ask?"</td></tr><tr><td><b>Message on the page</b></td><td>something affects everything here</td><td>"Strong wind today, check your ferry"</td></tr><tr><td><b>Short message</b> that disappears</td><td>"Saved"</td><td>never for errors</td></tr><tr><td><b>Dialog</b> that stops everything</td><td>only before something serious</td><td>"Cancel ticket?"</td></tr><tr><td><b>Notification</b> on the phone</td><td>it's important <b>now</b>, although the app is closed</td><td>"10:15 cancelled"</td></tr></table></div>
<p>From top to bottom, the interruption grows. Always take the <b>quietest</b> tool that's enough.</p>
`
    },
    {
      heading: 'Notifications are borrowed attention',
      html: `
<p>Every notification takes somebody out of their life. Test it with three questions: <b>Is it about this person? Now? Can they do something?</b> Three times yes, or don't send it.</p>
<p>"The 07:40 is cancelled, 08:30 has room": yes, yes, yes. "Discover our autumn offers!": no. After the second one of that kind, people switch them all off, and then they'll miss the cancellation too.</p>
`
    },
    {
      heading: 'Labels don\'t belong in the field',
      html: `
<p>A placeholder ("Enter card number") instead of a label looks tidy. But as soon as you type, it's gone. Whoever's interrupted no longer knows what belongs there. It's also usually too pale. <b>The label stands above the field and stays there.</b></p>
`,
      tip: 'Go through the questions Bea hears most. For each, there\'s a place on the screen where one line would have been enough.'
    }
  ],
  exercises: [
    {
      id: 'help-texts-1',
      title: 'One line in the right place',
      instructions: `<p>In this form, 12 of 100 type their name into "Number", and 20 of 100 ask why the phone number's needed. Help quietly.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Pay"
  t text "Pay $12" size=22 weight=700
  card field "Number" value=""
  tel field "Phone" value=""
  ok button "Pay $12" kind=main w=fill`,
      can: { card: ['text', 'hint'], tel: ['text', 'hint'], t: ['text'] }, add: [['A line of text', 'text "Text"', 's']], order: true,
      goals: [
      { t: 'The first label says which number', f: function (s, h) { return (/card/i.test(h.text('card'))); } },
      { t: 'A hint says how many digits, or where to find them', f: function (s, h) { return (/16|front|digits/i.test(h.p('card', 'hint') || '')); } },
      { t: 'At the phone number it says why', f: function (s, h) { return (/cancel|if|only|text you|delay/i.test((h.p('tel', 'hint') || '') + h.text('tel'))); } },
      { t: 'The hints are short, at most ten words each', f: function (s, h) { return ([h.p('card', 'hint'), h.p('tel', 'hint')].every(function (x) { return x && String(x).split(/\s+/).length <= 10; })); } }
    ],
      hint: 'Click a field and fill in "hint".',
      solution: `card "Card number"
card hint="16 digits on the front"
tel hint="We'll text you only if your ferry's cancelled"`
    },
    {
      id: 'help-texts-2',
      title: 'Notification or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Send it', 'Don\'t send it'],
      items: [
      { text: '"Your 17:20 back from Tern leaves in 45 minutes"', bucket: 'Send it', why: 'The last one. About me, now, I can do something.' },
      { text: '"We miss you!"', bucket: 'Don\'t send it', why: 'Not about me, but about the figures.' },
      { text: '"Pier changed: now pier 3"', bucket: 'Send it', why: 'Yes, yes, yes.' },
      { text: '"Our app has a new look"', bucket: 'Don\'t send it', why: 'Can be seen when it\'s opened.' },
      { text: '"Your card has 1 trip left" the evening before a working day', bucket: 'Send it', why: 'Useful, and at a good time.' },
      { text: '"Rate us!" while boarding', bucket: 'Don\'t send it', why: 'At the worst moment.' }
    ]
    },
    {
      id: 'help-texts-3',
      title: 'The question mark icon',
      instructions: `<p>Where may an explanation be hidden behind a small "?"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Background for the curious: "Why children\'s tickets are half price"', why: 'Nobody needs it in order to go on.' },
      { text: 'That the ticket can\'t be returned', why: 'Hiding that would be a trick.' },
      { text: 'What the number on the back of the card is, since many are looking for it', why: 'What many need belongs in plain sight.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Where does the label of a field belong?', options: ['Inside the field, to save space', 'Above the field, always visible', 'Behind a small question mark, for those who\'d like to know'], answer: 1, explain: 'A placeholder disappears as soon as you type.' },
    { q: 'When may the phone buzz?', options: ['It concerns this person, now, and they can do something', 'When something new is available', 'At least once a day, so that people don\'t forget that the app exists'], answer: 0, explain: 'Otherwise people switch everything off.' },
    { q: 'Which tool is right for "Saved"?', options: ['A dialog with an OK button', 'A notification on the phone, so that nobody misses it', 'A short message that disappears'], answer: 2, explain: 'Always the quietest tool that\'s enough.' }
  ],
  project:
  {
    id: 'help-texts-p',
    title: 'Your own week of notifications',
    instructions: `<p>Look at the notifications that your phone has shown in the last 24 hours.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How many? From which apps?', placeholder: '...', rows: 4 }, { label: 'How many pass the three questions?', placeholder: '...', rows: 4 }, { label: 'The best and the worst, word for word', placeholder: '...', rows: 4 }, { label: 'Rewrite the worst, or explain why it shouldn\'t exist', placeholder: '...', rows: 4 }],
    checklist: ['I counted them and didn\'t estimate'],
    model: `<p><b>47</b> in 24 hours. 21 messages from people, 9 from a shop, 6 news, 4 weather, 7 others.</p>
<p><b>Pass:</b> 23. Nearly all from people, plus "Your parcel is at the neighbour's".</p>
<p><b>Best:</b> "Rain in 15 minutes." I closed the window. <b>Worst:</b> "🔥 Don't miss out, Sam!" Miss what?</p>
<p><b>Shouldn't exist.</b> I've switched the shop off. If they'd written only "Your order's arrived", they'd still be allowed to.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
