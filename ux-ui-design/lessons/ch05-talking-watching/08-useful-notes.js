window.LESSONS.push({
  id: 'useful-notes',
  title: 'Taking useful notes',
  summary: 'Quotes and actions, apart from your opinions.',
  sections: [
    {
      heading: 'What\'s left after a week',
      html: `
<p>Six talks, two afternoons at the pier. On Friday, it says in the notebook: "Leila: annoyed about the app. Likes coffee. Weather!!" That's worthless. Why annoyed? What about the weather?</p>
<p>What you write down now is all that remains. The talk itself is over.</p>
`
    },
    {
      heading: 'Three kinds of notes, three signs',
      html: `
<ul><li><b>Q for quote:</b> what the person says, word for word, as well as you can. "I always ask Bea."</li><li><b>A for action:</b> what the person does. <i>Opens the app, closes it, looks at the board.</i></li><li><b>I for interpretation:</b> what <b>you</b> think about it. <i>Doesn't trust the app?</i></li></ul>
<p>The first two are evidence. The third one is useful too, but it must remain recognisable as yours. Otherwise your guess turns into a "fact" within three days, and on Friday someone says: "Passengers don't trust the app."</p>
`
    },
    {
      heading: 'Practical',
      html: `
<ul><li><b>One thought, one line.</b> On Friday, each line becomes a sticky note.</li><li><b>Who said it?</b> A code at the end: "R2" for the second regular. No names.</li><li><b>Small words count.</b> "Actually", "usually", "luckily". Write them down.</li><li><b>Numbers exactly:</b> "seven of ten", not "many".</li><li>Straight afterwards: ten minutes to complete it, together.</li><li>If a program types out a recording, <b>check</b> important sentences by listening. Names, numbers and small words such as "not" are easily wrong.</li></ul>
`,
      tip: 'Write your own ideas into a separate column on the right. Then you don\'t lose them, and they don\'t mix with what you heard.'
    }
  ],
  exercises: [
    {
      id: 'useful-notes-1',
      title: 'Quote, action or interpretation?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Quote', 'Interpretation', 'Action'],
      items: [
      { text: '"I just don\'t know if it\'s still valid."', bucket: 'Quote', why: 'Word for word, with the "just".' },
      { text: 'Needs more security', bucket: 'Interpretation', why: 'That\'s your word for it.' },
      { text: 'Shows the ticket to Bea before going to the gate', bucket: 'Action', why: 'Seen.' },
      { text: 'Has the timetable as the background picture of the phone', bucket: 'Action', why: 'Seen, and a wonderful workaround.' },
      { text: 'Isn\'t good with technology', bucket: 'Interpretation', why: 'Hm. Somebody who changes the background picture?' },
      { text: '"The kids want to sit upstairs, always."', bucket: 'Quote', why: 'Word for word.' }
    ]
    },
    {
      id: 'useful-notes-2',
      title: 'Clean up the notes',
      instructions: `<p>Somebody has mixed everything up. Write three clean lines: one quote, one action, one interpretation that's marked as such.</p>`,
      kind: 'doc',
      title: 'Notes, first visit, person F1',
facts: '<p><b>The page from the notebook</b></p><p>"F1 totally confused by prices!! Looked at the list for a long time (about a minute), then said something like do I need a ticket for the little one, she is three. Then went to the window. Doesn\'t trust the machine obviously. Should have a family ticket."</p>',
parts: [
  { id: 'q', label: 'Quote', rows: 2, need: [[function (t) { return /["“].+["”]/.test(t); }, 'In quotation marks'], [['little one', 'three'], 'What the person said'], [{ not: ['confused', 'trust'] }, 'None of your own words']] },
  { id: 'a', label: 'Action', rows: 2, need: [[['minute', 'window'], 'What could be seen'], [{ not: ['confused', 'obviously', 'trust', 'totally'] }, 'No judgement']] },
  { id: 'i', label: 'My interpretation', rows: 2, need: [[['perhaps', 'maybe', 'might', 'could', '?', 'i think', 'my guess'], 'It shows that it\'s a guess'], [{ min: 4, max: 40 }, 'One short thought']] }
],
check: ['Somebody who wasn\'t there can tell what happened and what I made of it'],
      hint: 'The person asked something. That\'s the quote. Then they looked and walked: that\'s the action.',
      solution: `q: "Do I need a ticket for the little one? She's three." (F1)
a: Looks at the price list for about a minute, then goes to the window. (F1)
i: Perhaps the price list doesn't say clearly from which age children pay?`
    },
    {
      id: 'useful-notes-3',
      title: 'Two hours later',
      instructions: `<p>You read your note "Leila: trust!!" and don't know any more what it meant. What do you do next time?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Rely on your memory', why: 'It has just let you down.' },
      { text: 'Write more exclamation marks', why: 'It would be louder, not clearer.' },
      { text: 'Write down the sentence that made you think of "trust"', why: 'Then the thought can be found again, by others too.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which one is an interpretation?', options: ['"Looks at the board three times"', '"\'I always ask Bea\'"', '"Doesn\'t trust the app"'], answer: 2, explain: 'It may be true. But it\'s your conclusion, and it has to be marked as such.' },
    { q: 'Why one thought per line?', options: ['Because later, each line is moved around on its own', 'Because it saves paper', 'Because long sentences are hard to read for the others in the team'], answer: 0, explain: 'On Friday, the lines turn into sticky notes.' },
    { q: 'A program has typed out the recording. What do you check?', options: ['Nothing, it\'s a computer', 'Names, numbers and small words like "not"', 'Only the spelling of the difficult words and the commas'], answer: 1, explain: 'A missing "not" turns the sentence round.' }
  ],
  project:
  {
    id: 'useful-notes-p',
    title: 'Take notes with three signs',
    instructions: `<p>Listen to a talk of ten minutes (a podcast, a radio programme, a friend who agrees) and take notes.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five lines with Q', placeholder: '...', rows: 4 }, { label: 'What did you see or hear apart from words? (A)', placeholder: '...', rows: 4 }, { label: 'Two lines with I, clearly marked', placeholder: '...', rows: 4 }, { label: 'Which small word would you nearly have left out?', placeholder: '...', rows: 4 }],
    checklist: ['One thought per line', 'Somebody else could tell your guesses from the evidence'],
    model: `<p><b>Q</b> "We don't really have a system, to be honest." <b>Q</b> "My sister just knows." <b>Q</b> "It's fine until somebody's ill." <b>Q</b> "I've got a list, but only in my head." <b>Q</b> "That was the day I bought the whiteboard."</p>
<p><b>A</b> laughs before "whiteboard". Long pause after "ill".</p>
<p><b>I</b> The sister is the system? <b>I</b> Perhaps something went wrong once that they don't want to talk about.</p>
<p><b>Small word:</b> "until". Without it, the third sentence says the opposite.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
