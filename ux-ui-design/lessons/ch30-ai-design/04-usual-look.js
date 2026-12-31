window.LESSONS.push({
  id: 'usual-look',
  title: 'Escaping the usual look',
  summary: 'Your own tokens, content and references.',
  sections: [
    {
      heading: 'You recognise it immediately',
      html: `
<p>A gradient from violet to blue. Three cards in a row, each with an icon in a round square. "Supercharge your workflow." Everything centred, everything round, everything the same distance. You've seen it a hundred times this month.</p>
<p>If everybody asks the same tools the same questions, everything looks the same. A <b>brand</b> is the opposite of that.</p>
`
    },
    {
      heading: 'Where the own look comes from',
      html: `
<ol><li><b>From the thing itself.</b> What does your subject have? Rust, ropes, timetables, signal flags, salt on the window. A ferry has more to offer than a gradient.</li><li><b>From real content.</b> "If it's windy, sit on the left" can't be found in any training data. Bea said it.</li><li><b>From your tokens.</b> Your colours, your type, your corners, as rules in the request.</li><li><b>From references outside the web.</b> Old tickets from 1962, the lettering on the boat, posters, nautical charts. Not the ten prettiest pages of this week.</li><li><b>From one brave decision.</b> One thing that's different: huge times. Only one photo. No cards at all.</li></ol>
`
    },
    {
      heading: 'The test',
      html: `
<p>Cover the logo. <b>Could it be another company's?</b> Then go back to number 1.</p>
`
    },
    {
      heading: 'The signs of the usual look',
      html: `
<div class="tbl"><table><tr><th>Sign</th><th>Rather</th></tr><tr><td>Gradient without a reason</td><td>an area in your colour</td></tr><tr><td>Three equal cards with icons</td><td>what's most important, large, the rest smaller</td></tr><tr><td>"Seamless", "powerful", "reimagined"</td><td>what exactly happens</td></tr><tr><td>Everything centred</td><td>an edge that text can lean on</td></tr><tr><td>Emoji as icons</td><td>your own set, or none</td></tr><tr><td>Everything with the same distance</td><td>near what belongs together</td></tr></table></div>
<p>None of it is forbidden. It just has to be <b>chosen</b>, not left over.</p>
`,
      tip: 'Collect for one week, only things that aren\'t on a screen: a bus ticket, a shop sign, a label. Photograph them. That\'s your own box of ideas, and no machine has it.'
    }
  ],
  exercises: [
    {
      id: 'usual-look-1',
      title: 'Make it ours',
      instructions: `<p>This start page came from a tool. Make it recognisable as Lantern Ferries: our colours, our words, one clear order.</p>`,
      kind: 'frame',
      design: `s frame w=360 pad=20 gap=16 title="Start page"
  h text "Travel, reimagined" size=24 weight=700 color=plum
  p text "Seamless journeys for everyone." color=plum
  b button "Get started" fill=plum radius=24
  c1 frame fill=blush radius=20 pad=14 gap=4 w=fill
    c1t text "Fast" weight=700
  c2 frame fill=blush radius=20 pad=14 gap=4 w=fill
    c2t text "Easy" weight=700`,
      can: { '*': ['text', 'size', 'color', 'fill', 'radius', 'weight', 'gap', 'pad'] }, lock: ['s'], add: [['Text', 'text "Text"', 's'], ['Photo of the ferry', 'img kind=ferry w=fill h=120 alt="The Heron leaving the harbour"', 's']], order: true, remove: true, check: ['contrast', 'small'],
      goals: [
      { t: 'The words belong to us: a time or a real place is in the heading', f: function (s, h) { return (/\d\d:\d\d|Tern|Alder|Rowan|Saltmere|ferry/i.test(h.text('h'))); } },
      { t: 'No empty words: "seamless", "reimagined", "Get started" are gone', f: function (s, h) { return (!h.all('text').concat(h.all('button')).some(function (n) { return /seamless|reimagined|get started/i.test(h.text(n.id)); })); } },
      { t: 'No plum any more: heading and button in our colours, and readable', f: function (s, h) { return ([h.p('h', 'color'), h.p('b', 'fill')].every(function (c) { return !/plum|5c3559/i.test(String(c)); }) && h.con('b') >= 4.5); } },
      { t: 'The heading leads: at least 30', f: function (s, h) { return (+h.p('h', 'size') >= 30); } },
      { t: '"Fast" and "Easy" have gone, or say something exact', f: function (s, h) { return (!h.all('text').concat(h.all('button')).some(function (n) { return /^(fast|easy)$/i.test(h.text(n.id)); })); } }
    ],
      hint: 'Heading: "To Tern at 10:15.", button: "Two tickets, please". The cards can be deleted, or say "75 minutes" and "Bicycles come along".',
      solution: `h "To Tern at 10:15."
h size=32 color=ink
p "75 minutes. Coffee is on deck 2."
p color=ink
b "Buy tickets"
b fill=teal radius=8
c1t "Bicycles come along for $3"
c1 fill=sand radius=8
remove c2`
    },
    {
      id: 'usual-look-2',
      title: 'Usual, or our own?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Usual', 'Our own'],
      items: [
      { text: '"Your journey, simplified"', bucket: 'Usual', why: 'Fits everybody.' },
      { text: '"Dogs may come on deck, cats prefer to stay at home"', bucket: 'Our own', why: 'Somebody lives there.' },
      { text: 'Violet gradient behind white text', bucket: 'Usual', why: 'Seen a hundred times.' },
      { text: 'Times as large as on the old departure board', bucket: 'Our own', why: 'From the thing itself.' },
      { text: 'Three cards: fast, safe, easy', bucket: 'Usual', why: 'Says nothing.' },
      { text: 'The stripes of the signal flags as an edge', bucket: 'Our own', why: 'A reference outside the web.' }
    ]
    },
    {
      id: 'usual-look-3',
      title: '"But that\'s what modern pages look like"',
      instructions: `<p>Priya has shown you five that all look alike. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Right, they all look alike. By what would passengers recognise us with the logo covered?"', why: 'A question that both can answer.' },
      { text: '"OK, then we\'ll do it like that."', why: 'Number six.' },
      { text: '"Modern is over."', why: 'Against an opinion with an opinion.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why do many pages made with AI look the same?', options: ['There\'s a law about colours on the web', 'Same tools, same requests, and the average as the answer', 'The tools have only been able to use the colour violet since the latest update came out'], answer: 1, explain: 'What\'s yours has to come from you.' },
    { q: 'What\'s the "logo test"?', options: ['Cover the logo: would you still recognise whose page it is?', 'Whether the logo is large enough', 'A check of whether the logo can be printed in black and white and at a very small size'], answer: 0, explain: 'If not, back to the subject itself.' },
    { q: 'Where do good references for an own look come from?', options: ['From the ten most popular pages of the week, since they\'ve already been a success', 'Only from other ferry companies', 'From the world of the subject: old tickets, signs, materials'], answer: 2, explain: 'No machine has your box of ideas.' }
  ],
  project:
  {
    id: 'usual-look-p',
    title: 'Your own box of ideas',
    instructions: `<p>Collect material for a look that belongs only to your subject.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five things from the real world of your subject: materials, signs, words', placeholder: '...', rows: 4 }, { label: 'Three sentences that only you could write', placeholder: '...', rows: 4 }, { label: 'Your tokens as rules for a request', placeholder: '...', rows: 4 }, { label: 'The one brave decision', placeholder: '...', rows: 4 }, { label: 'The logo test: who else could it belong to?', placeholder: '...', rows: 4 }],
    checklist: ['None of my references is a website'],
    model: `<p><b>Things:</b> wheel of the bin on cobbles, yellow stickers from the town, chalk board in the hallway, smell in July, the sound at 7:00.</p>
<p><b>Sentences:</b> "The lorry doesn't wait." "Glass is loud, please not after 10." "Mrs Petrov hears everything."</p>
<p><b>Tokens:</b> moss, chalk, brown, rounded only a little.</p>
<p><b>Brave:</b> one word per day, as large as the screen.</p>
<p><b>Logo test:</b> could still be a garden app. More chalk.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
