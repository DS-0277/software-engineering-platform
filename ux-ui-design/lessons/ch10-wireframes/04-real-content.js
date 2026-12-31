window.LESSONS.push({
  id: 'real-content',
  title: 'Real words, real numbers',
  summary: 'Long names, zero results, five passengers.',
  sections: [
    {
      heading: 'Lorem ipsum lies',
      html: `
<p>On the beautiful drawing, the passenger is called "Anna Bell", travels to "Alder", and there are three sailings. Everything fits.</p>
<p>In reality, the passenger is called "Konstantinos Papadopoulos-Weatherington", travels with five people and three bicycles, and today there are no sailings at all.</p>
<p><b>Placeholder text</b> ("Lorem ipsum dolor sit amet") hides exactly the problems that you need to find. It always has the right length.</p>
`
    },
    {
      heading: 'Collect your difficult data',
      html: `
<p>Make a list <b>once</b> and use it for every screen:</p>
<ul><li>the <b>longest</b> name, the <b>shortest</b> ("Li Wu"), one with special characters ("Søren Ångström")</li><li><b>0</b>, <b>1</b>, <b>7</b> and <b>480</b> results. And "1 passengers" is wrong: singular and plural.</li><li>$0, $7.50, $1,284.00</li><li>a date over New Year, an arrival after midnight</li><li>a picture that's missing, a picture in portrait format</li><li>text that Bea wrote in a hurry, without full stops</li></ul>
<p>The real data of the company are the best. Ask Theo for 50 rows. But <b>no real names</b> of passengers in your drafts: change them.</p>
`,
      tip: 'Ask for the longest entry that exists at the moment, and design for 20% more.'
    }
  ],
  exercises: [
    {
      id: 'real-content-1',
      title: 'Will it hold?',
      instructions: `<p>The ticket was drawn for "Anna Bell". Now fill it with difficult data and make it hold: name <code>Konstantinos Papadopoulos-Weatherington</code>, 2 adults and 3 children to Tern.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Your ticket"
  t text "Your ticket" size=20 weight=700
  row frame dir=row justify=between gap=12
    n text "Anna Bell" size=26 weight=700
    p text "$12" size=26 weight=700
  who text "1 adult" size=16`,
      can: { n: ['text', 'size', 'w'], p: ['text', 'size'], who: ['text'], row: ['dir', 'gap'], t: ['text'] }, check: ['wide', 'small'],
      goals: [
      { t: 'The long name is on it, in full', f: function (s, h) { return (/Konstantinos Papadopoulos-Weatherington/.test(h.text('n'))); } },
      { t: 'The right people and the right price', f: function (s, h) { return (/2 adults/i.test(h.text('who')) && /3 children/i.test(h.text('who')) && /\$?63/.test(h.text('p'))); } },
      { t: 'Nothing hangs over the edge', f: function (s, h) { return (h.n('n').x + h.n('n').w <= 324.5 && h.n('p').x + h.n('p').w <= 324.5); }, keep: true },
      { t: 'The name takes at most two lines', f: function (s, h) { return (h.n('n').h <= h.p('n', 'size') * 2.9); }, keep: true },
      { t: 'It\'s still well readable', f: function (s, h) { return (h.p('n', 'size') >= 18); }, keep: true }
    ],
      hint: 'Name and price no longer fit side by side. Put them below each other, and make the name a little smaller. Adults $18, children half.',
      solution: `n "Konstantinos Papadopoulos-Weatherington"
p "$63"
who "2 adults, 3 children"
row dir=col gap=6
n size=20 w=fill`
    },
    {
      id: 'real-content-2',
      title: 'Cut it off with "..."?',
      instructions: `<p>Where is it all right to shorten a text with three dots?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The name on the ticket', why: 'It gets compared.' },
      { text: '"Your 10:15 sailing has been can..."', why: 'The end was the important thing.' },
      { text: 'The third line of a description, if a tap shows all of it', why: 'Nothing gets lost.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s the problem with Lorem ipsum?', options: ['It\'s Latin', 'It always has exactly the right length', 'It takes so long to write that hardly any time is left for the design'], answer: 1, explain: 'It hides what you need to find.' },
    { q: 'Which numbers do you test a list with?', options: ['3 and 5', 'The average number, because that will be the most frequent case', '0, 1 and very many'], answer: 2, explain: 'At the edges, it breaks.' },
    { q: 'Where do good difficult data come from?', options: ['From the company\'s data, with the names changed', 'From your imagination alone', 'From the passenger list, exactly as it is, since that\'s the most realistic'], answer: 0, explain: 'Real, but nobody\'s personal data in a draft.' }
  ],
  project:
  {
    id: 'real-content-p',
    title: 'Stress a screen',
    instructions: `<p>Take one of your wireframes and fill it with difficult data.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your list: longest, shortest, 0, 1, many', placeholder: '...', rows: 4 }, { label: 'Which one broke the screen?', placeholder: '...', rows: 4 }, { label: 'What did you change?', placeholder: '...', rows: 4 }, { label: 'Which question did that raise that nobody had asked?', placeholder: '...', rows: 4 }],
    checklist: ['I tried at least five cases', 'No real person\'s data are in my draft'],
    model: `<p><b>Screen:</b> "It's Jo's turn with the bins".</p>
<p><b>List:</b> Jo; Maximiliane-Charlotte; nobody (all on holiday); two at once; the day after New Year.</p>
<p><b>Broke:</b> "nobody". The screen said "It's 's turn".</p>
<p><b>Changed:</b> "Nobody's at home this week. Would you ask next door?"</p>
<p><b>New question:</b> who enters the holidays?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
