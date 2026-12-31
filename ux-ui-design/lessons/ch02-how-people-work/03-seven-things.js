window.LESSONS.push({
  id: 'seven-things',
  title: 'Seven things at once?',
  summary: 'Memory is small. Good screens let people recognise instead of remember.',
  sections: [
    {
      heading: 'A number you\'ve heard before',
      html: `
<p>"People can hold seven things in their head." It comes from a famous article by George Miller from 1956. Later research is less generous: for new things without any help, it's more like <b>four</b>.</p>
<p>But don't conclude that a menu may only have four entries! A menu is on the screen. You don't have to remember it. The limit is for what's <b>gone</b> and still needed.</p>
`
    },
    {
      heading: 'Recognise, don\'t remember',
      html: `
<p>Compare the two questions:</p>
<ul><li>"What is the code for Alder?" You have to <b>find it in your head</b>.</li><li>"Which of these three islands?" You only have to <b>recognise</b> it.</li></ul>
<p>The second one is much easier, for everybody, at any age. That's why lists, pictures, suggestions and "recently used" are so helpful. And that's why the booking page with its code fields failed.</p>
`
    },
    {
      heading: 'Chunks help',
      html: `
<p>555 0142 is easier than 5550142. If you group things, each group counts as one. Ticket numbers, card numbers and dates should be shown in groups, and typed in <b>any</b> way: with spaces, without, with a dash. The computer can sort that out.</p>
`,
      tip: 'Look for the words "please note" and "remember" in your product. Behind each one, there\'s something the computer could remember instead.'
    }
  ],
  exercises: [
    {
      id: 'seven-things-1',
      title: 'The booking number',
      instructions: `<p>After buying, the app shows "Your booking number is 7718290346. You need it if you want to change something." What's best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Keep the ticket in the app and send it by e-mail, with "Change" right beside it', why: 'Nobody has to remember or type anything. The number can still be there, for the phone line.' },
      { text: 'Write "Please make a note of this number" in bold', why: 'Now people need a pen on a ferry pier.' },
      { text: 'Make the number shorter: 77182', why: 'Better, but it\'s still homework.' }
    ],
      answer: 0
    },
    {
      id: 'seven-things-2',
      title: 'Bring back what was forgotten',
      instructions: `<p>The payment page forces people to remember what they chose. Add a summary to it. You need a frame called <code>sum</code> with at least the way, the time and the price.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Payment"
  t text "Payment" size=24 weight=700
  sum frame gap=4 fill=card pad=14 radius=12 border=edge
    s1 text "Your booking" weight=700
  card field "Card number"
  pay button "Continue" w=fill fill=teal`,
      can: { t: ['text'], sum: ['gap'], s1: ['text'], pay: ['text'], '*': ['text', 'color'] }, add: [['Line of text', 'text "New line"', 'sum', 'line']], remove: true, order: true, lock: ['card', 's'],
      goals: [
      { t: 'The summary says where the trip goes', f: function (s, h) { return (/alder/i.test(h.kids('sum').map(function (k) { return h.text(k); }).join(' '))); } },
      { t: 'It says when', f: function (s, h) { return (/09:40/.test(h.kids('sum').map(function (k) { return h.text(k); }).join(' '))); } },
      { t: 'The button says how much will be paid', f: function (s, h) { return (/\$ ?12/.test(h.text('pay'))); } }
    ],
      hint: 'It\'s Leila\'s usual trip: Saltmere to Alder at 09:40 for $12. Add lines to the summary with the button "+ Line of text", then change their words. The button needs new words too.',
      solution: `add line text "Saltmere to Alder" in sum
add line2 text "Today at 09:40, 1 adult" color=soft in sum
pay "Pay $12"`
    }
  ],
  quiz: [
    { q: 'How many entries may a visible menu have, according to memory research?', options: ['Exactly seven', 'Four at most, since newer studies found a lower number', 'Memory research doesn\'t answer that'], answer: 2, explain: 'You don\'t have to remember what you can see. Finding things in a long menu is another matter: see the next lesson.' },
    { q: 'Which question is easiest to answer?', options: ['"Which of these three islands?"', '"What\'s the code for Alder?"', '"Which island did you visit last?"'], answer: 0, explain: 'Recognising is easier than remembering.' },
    { q: 'How should an app deal with a card number typed with spaces?', options: ['Show an error, since a card number has no spaces', 'Accept it and take the spaces out itself', 'Delete the number and ask again'], answer: 1, explain: 'Groups help people. Computers don\'t mind.' },
    { q: 'On the payment page, the chosen sailing isn\'t visible any more. What will many people do?', options: ['Pay without a doubt', 'Call the office', 'Go back to check'], answer: 2, explain: 'And if the page then forgets what they typed, some will give up.' }
  ],
  project:
  {
    id: 'seven-things-p',
    title: 'Homework for the memory',
    instructions: `<p>Do something with several steps, on a website or at a machine, and note everything you had to remember on the way.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you do?', placeholder: '...', rows: 4 }, { label: 'Which things did you need in a later step, although they weren\'t visible any more?', placeholder: '...', rows: 4 }, { label: 'Where did you have to know something by heart, such as a code, a number or a name?', placeholder: '...', rows: 4 }, { label: 'For each one: how could the product show it, remember it or offer it as a choice?', placeholder: '...', rows: 4 }],
    checklist: ['I found at least three things', 'My ideas take work away from people instead of asking them to be careful'],
    model: `<p><b>Extending my passport online.</b> I needed: the number of the old passport (in the other room), the date of the photo, and the office I had chosen in step 1, when step 4 asked "Is this office correct?" without naming it.</p>
<p>By heart: the abbreviation of my office.</p>
<p><b>Better:</b> step 4 names the office. The number of the passport can be read from a photo. And before step 1, a list says what I need to have at hand.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
