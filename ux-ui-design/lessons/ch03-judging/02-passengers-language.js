window.LESSONS.push({
  id: 'passengers-language',
  title: 'Speak the passenger\'s language',
  summary: 'Familiar words, and things that behave the same everywhere.',
  sections: [
    {
      heading: '"Pax type"',
      html: `
<p>Inside a company, everybody talks in short words: pax, tariff B, carrier, no-show. After a year, nobody hears it any more. Then these words go onto the website, and the passengers stand outside.</p>
<p>The rule is simple: <b>use the words your passengers use.</b> You find them for free, at the window, on the phone line and in the search box of the website.</p>
`
    },
    {
      heading: 'The same thing always has the same name',
      html: `
<p>Is it a <i>ticket</i>, a <i>booking</i>, a <i>reservation</i> or an <i>order</i>? On the old website, it's all four, depending on the page. People then believe that these are four different things, and look for the "reservation" that belongs to the "ticket".</p>
<p>Choose one word and keep it, on the website, in the app, on the machine, in the e-mail <b>and</b> at the window. Consistency isn't boring. It means that people only have to learn something once.</p>
`
    },
    {
      heading: 'Consistent in behaviour, too',
      html: `
<p>Same look, same behaviour, on three levels:</p>
<ol><li><b>Inside the product:</b> "Buy" is always teal and always at the bottom.</li><li><b>On the device:</b> the back gesture goes back, as in all other apps.</li><li><b>In the world:</b> red means stop, a basket means shopping.</li></ol>
<p>If two of them contradict each other, the outer level usually wins, because people have learned it for longer. But consistency isn't an end in itself: if a different button prevents a disaster, let it be different.</p>
`,
      tip: 'Keep a word list from the first day on: the word we use, the words we don\'t use, and what it means. Ten lines are enough to begin with.'
    }
  ],
  exercises: [
    {
      id: 'passengers-language-1',
      title: 'Repair the words',
      instructions: `<p>Change the words so that Marek understands them without a dictionary. Keep it short.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14
  title text "Pax selection" size=24 weight=700
  adult check "ADT" on=yes
  child check "CHD 4-15"
  small check "INF"
  go button "Proceed to fare calculation" w=fill fill=teal`,
      can: { title: ['text'], adult: ['text'], child: ['text'], small: ['text'], go: ['text'] },
      goals: [
      { t: 'The title is a question or names the passengers', f: function (s, h) { return (/who|passenger|travel/i.test(h.text('title')) && !/pax/i.test(h.text('title'))); } },
      { t: 'Every age group has a real word', f: function (s, h) { return (/adult/i.test(h.text('adult')) && /child/i.test(h.text('child')) && /under 4|small|baby|bab|toddler|young/i.test(h.text('small'))); } },
      { t: 'Parents see that small children travel free', f: function (s, h) { return (/free/i.test(h.text('small'))); } },
      { t: 'The button has four words or fewer, and "fare calculation" is gone', f: function (s, h) { return (h.text('go').split(/\s+/).length <= 4 && !/calculation|proceed/i.test(h.text('go'))); } }
    ],
      hint: 'What would Bea ask? "Who\'s travelling?"',
      solution: `title "Who's travelling?"
adult "Adults"
child "Children from 4 to 15, half price"
small "Children under 4, free"
go "Show price"`
    },
    {
      id: 'passengers-language-2',
      title: 'A word from the office or from the pier?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Office', 'Pier'],
      items: [
      { text: 'Tariff zone', bucket: 'Office', why: 'Passengers think in islands, not in zones.' },
      { text: 'Return ticket', bucket: 'Pier', why: 'Everybody asks for it like that.' },
      { text: 'Ancillary services', bucket: 'Office', why: 'That\'s the bicycle and the dog.' },
      { text: 'Last ferry back', bucket: 'Pier', why: 'The most common question on a day trip.' },
      { text: 'Embarkation', bucket: 'Office', why: '"Getting on" is enough.' },
      { text: 'Is it sailing?', bucket: 'Pier', why: '40 calls a day use exactly these words.' }
    ]
    },
    {
      id: 'passengers-language-3',
      title: 'A new word?',
      instructions: `<p>Priya wants to call the ticket "LanternPass", because it sounds special. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, brands don\'t belong in an app', why: 'That isn\'t true, and it won\'t make you a friend.' },
      { text: 'Yes, a brand needs its own words', why: 'Then everybody has to learn that a LanternPass is a ticket.' },
      { text: '"Let\'s call it ticket, and give the ten-trip card the name"', why: 'The common thing keeps the common word. For a real new product, a name can make sense.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Where do you find the words passengers use?', options: ['In the terms and conditions', 'At the window, on the phone and in the search box', 'In the marketing plan, because it\'s written for customers'], answer: 1, explain: 'People tell you their words every day. You only have to write them down.' },
    { q: 'One page says "booking", another "reservation", and both mean the same. What do people think?', options: ['That they\'re two different things', 'That the company has a rich language', 'Nothing. They understand it from the context'], answer: 0, explain: 'And then they look for the second thing.' },
    { q: 'Your app\'s back gesture does something different from all other apps. Which one should change?', options: ['The other apps', 'Yours, because people have learned the other one', 'Neither, since every app has its own rules'], answer: 1, explain: 'What people know from the whole device is stronger than your own idea.' },
    { q: 'When may something look or behave differently from the rest?', options: ['Never', 'Whenever the designer wants to set an accent on a page', 'When the difference protects people from harm'], answer: 2, explain: '"Delete everything" may, and should, look unlike "Save".' }
  ],
  project:
  {
    id: 'passengers-language-p',
    title: 'Your word list',
    instructions: `<p>Choose a product or a place with its own language: your workplace, a sports club, an authority.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five words that outsiders don\'t understand', placeholder: '...', rows: 4 }, { label: 'For each of them: what would somebody say who\'s there for the first time?', placeholder: '...', rows: 4 }, { label: 'Is there something that has two or three names? Which one stays?', placeholder: '...', rows: 4 }, { label: 'Where can you hear or read the words of the "passengers"?', placeholder: '...', rows: 4 }],
    checklist: ['I tried the new words on somebody from outside'],
    model: `<p><b>The climbing hall.</b> "Topas" means a harness check; newcomers say "somebody looks at my knot". "Autobelay": "the machine that holds you". "Flash": "first try". "Beta": "tips". "Slab": "the wall that leans back".</p>
<p><b>Two names:</b> "entry" and "ticket" are the same. "Entry" stays, because it's written above the door.</p>
<p><b>Where to listen:</b> at the counter on a rainy Sunday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
