window.LESSONS.push({
  id: 'words-grow',
  title: 'When words grow',
  summary: 'Room for longer languages.',
  sections: [
    {
      heading: '"Buy" isn\'t always three letters',
      html: `
<p>In summer, one in four passengers comes from abroad. The site is now going to speak German, too. Mai translates, and the design bursts: "Buy" is "Kaufen", "Settings" is "Einstellungen", and "Life jackets" is "Rettungswesten". The button that was exactly as wide as "Pay" cuts off the word in the middle.</p>
`
    },
    {
      heading: 'How much longer?',
      html: `
<p>Rough values for translations from English. The shorter the text, the more it grows:</p>
<div class="tbl"><table><tr><th>English text</th><th>Allow for</th></tr><tr><td>up to 10 characters ("Settings")</td><td>up to 200% more</td></tr><tr><td>11 to 20 characters</td><td>80 to 100% more</td></tr><tr><td>21 to 70 characters</td><td>40 to 60% more</td></tr><tr><td>over 70 characters</td><td>30% more</td></tr></table></div>
<p>These numbers have been used by IBM and the W3C for many years. Chinese and Japanese are often <b>shorter</b>, but need larger letters. Khmer and Thai need <b>more height</b>, because signs stand above and below the letters.</p>
`
    },
    {
      heading: 'Seven habits',
      html: `
<ol><li><b>Areas grow with the text.</b> No fixed widths on buttons and tabs.</li><li><b>Rows may break.</b> Two lines are better than "Einstellu...".</li><li><b>Never put sentences together from pieces.</b> "You have" + 3 + "tickets" has a different order in Japanese, and in Polish "tickets" has a different form for 2 and for 5.</li><li><b>No text in pictures.</b> Nobody finds it when translating.</li><li><b>Names of languages in their own language:</b> "Deutsch", "ភាសាខ្មែរ". No flags: which one would you take for English, for Spanish, for French in Canada?</li><li><b>Give the translators context:</b> "Book" (noun or verb?), with a picture of the screen, and the maximum length.</li><li><b>Test early with pseudo-language:</b> "[!!! Šéttîñgš öñé twö !!!]" makes every text 40% longer and shows what was forgotten.</li></ol>
`,
      tip: 'Ask a machine for a first translation, and a person for the last one. "Fähre" and "Messe" are both "fair" something. Buttons have no context, and that\'s where machines make the most mistakes.'
    }
  ],
  exercises: [
    {
      id: 'words-grow-1',
      title: 'Make room for German',
      instructions: `<p>The buttons were measured for English. Switch both to a width that fits, give the title a smaller size or let it wrap, and don't shorten the words.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Sailing"
  t text "Nächste Abfahrt nach Alder" size=20 weight=700 w=fill
  p text "09:40, Anleger 2" w=fill
  r frame dir=row gap=10 w=fill
    a button "Kaufen" w=80 kind=main
    b button "Benachrichtigen" w=90 kind=second
  h frame dir=row justify=between align=center w=fill
    h1 text "Einstellungen" w=70 wrap=none
    h2 icon name=next size=20`,
      can: { r: ['dir', 'gap', 'w'], a: ['w'], b: ['w'], h1: ['w'], t: ['size'] }, check: ['space', 'outside', 'overlap', 'long'],
      goals: [
      { t: '"Benachrichtigen" fits on its button', f: function (s, h) { return (h.n('b').w >= 150 && !h.issues('long').length); } },
      { t: '"Einstellungen" is completely visible', f: function (s, h) { return (h.n('h1').w >= 88); } },
      { t: 'Nothing sticks out of the screen', f: function (s, h) { return (h.n('b').x + h.n('b').w <= 341 && !h.issues('outside').length); } },
      { t: 'No word was shortened', f: function (s, h) { return (/Benachrichtigen/.test(h.text('b')) && /Einstellungen/.test(h.text('h1'))); }, keep: true }
    ],
      hint: '<code>w=hug</code> makes a button as wide as its text, <code>w=fill</code> as wide as there\'s room. If two don\'t fit side by side, <code>dir=col</code> puts them below each other.',
      solution: `r dir=col
a w=fill
b w=fill
h1 w=hug`
    },
    {
      id: 'words-grow-2',
      title: 'Will it survive the translation?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Survives', 'Breaks'],
      items: [
      { text: 'A button that\'s as wide as its text plus padding', bucket: 'Survives', why: 'It grows along.' },
      { text: '"You have " + n + " tickets" put together from three pieces', bucket: 'Breaks', why: 'Other order, other endings.' },
      { text: 'Labels above the fields', bucket: 'Survives', why: 'Room for the whole width.' },
      { text: 'Tabs with a fixed width of 80 pixels', bucket: 'Breaks', why: '"Benachrichtigungen" needs 150.' },
      { text: '"SALE" as part of a photo', bucket: 'Breaks', why: 'Nobody finds it when translating.' },
      { text: 'Icon and word below each other, with two lines for the word', bucket: 'Survives', why: 'Room for a break.' }
    ]
    },
    {
      id: 'words-grow-3',
      title: 'The button is too short for German',
      instructions: `<p>What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Let the button grow, and put the two below each other if necessary', why: 'The layout follows the text.' },
      { text: '"Benachr." with a full stop', why: 'Nobody guesses it.' },
      { text: 'Smaller letters only in German', why: '11 pixels, and Henrik\'s cousin from Hamburg can\'t read it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: '"Settings" is translated. How much room do you leave for such short words?', options: ['10% more', 'Up to 200% more', 'None, since all European languages are about equally long when printed in the same size'], answer: 1, explain: 'The shorter the word, the more it can grow.' },
    { q: 'Why don\'t you put sentences together from pieces?', options: ['Order and endings are different in other languages', 'It makes the page slower', 'Screen readers forbid it'], answer: 0, explain: 'Always translate the whole sentence, with a gap for the number.' },
    { q: 'How do you show the choice of language?', options: ['With flags', 'Only in English, sorted by the alphabet, in the footer at the very bottom', 'With the names of the languages, each in its own language'], answer: 2, explain: 'Flags stand for countries, not for languages.' }
  ],
  project:
  {
    id: 'words-grow-p',
    title: 'Test with long words',
    instructions: `<p>Take a page of your project and make every text 40% longer. (In a pseudo-language, or translate it into German.)</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page, which language?', placeholder: '...', rows: 4 }, { label: 'What was cut off or jumped into the next line?', placeholder: '...', rows: 4 }, { label: 'Which sentence was put together from pieces?', placeholder: '...', rows: 4 }, { label: 'Your three repairs', placeholder: '...', rows: 4 }, { label: 'The note for the translators for the three most difficult words', placeholder: '...', rows: 4 }],
    checklist: ['I changed the layout, not the words'],
    model: `<p><b>Page "Tonight", German.</b></p>
<p><b>Cut off:</b> "Papiertonne rausstellen" on the button that was made for "Done". <b>Jumped:</b> the name of the day.</p>
<p><b>Pieces:</b> "Your turn in" + 3 + "days". New as a whole: "In 3 Tagen bist du dran".</p>
<p><b>Repairs:</b> button at full width, day above the name, tabs with an icon.</p>
<p><b>Notes:</b> "Bin" = rubbish bin, not a computer's bin. "Turn" = whose turn it is. "Swap" = exchange with a neighbour.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
