window.LESSONS.push({
  id: 'notes-to-themes',
  title: 'From notes to themes',
  summary: 'Grouping what belongs together.',
  sections: [
    {
      heading: 'Forty notes on one wall',
      html: `
<p>It's Friday, nine o'clock. On the wall hang forty sticky notes from six talks and two afternoons at the pier. Theo asks: "And what's the result?" That's not on the wall yet. It's <b>between</b> the notes.</p>
<p>You find it by moving things around: put next to each other what's about the same thing. Slowly, groups appear, and each gets a name. It's called an <b>affinity map</b> (affinity: closeness). It's the most used tool for making sense of research.</p>
`
    },
    {
      heading: 'How it goes',
      html: `
<ol><li><b>Everything up.</b> One thought per note, with the code of the person.</li><li><b>In silence.</b> Everybody moves notes. Whoever disagrees moves them back.</li><li><b>Names last.</b> First the group, then the name. If you begin with names ("Prices", "App"), you only find what you expected.</li><li><b>The name is a sentence.</b> Not "Weather" but "They hear about cancellations from neighbours". That's a statement you can work with.</li><li><b>Loners may stay alone.</b> A single note can be important.</li></ol>
`
    },
    {
      heading: 'Check your groups',
      html: `
<ul><li>Does every note really fit the heading? Read it aloud.</li><li>Are there people in it from <b>different</b> groups, or just Leila three times?</li><li>What <b>contradicts</b> it? Look for it on purpose. If you find nothing, you haven't looked.</li><li>Very large group? There are probably two in it. Eight of forty notes is already a lot.</li></ul>
`,
      tip: 'Take a photo of the wall before lunch. Sticky notes fall down, and the one who cleans means well.'
    }
  ],
  exercises: [
    {
      id: 'notes-to-themes-1',
      title: 'The wall on Friday',
      instructions: `<p>Sixteen notes from the research. Find the groups, then give each a name that's a <b>statement</b>. (R = regular, F = first visit, O = watched)</p>`,
      kind: 'wall',
      notes: `a | "Kaya writes to the whole street." | butter | R1
b | Looks at the phone 7 times in 2 hours | mint | R1
c | "On the website it always says: all fine." | butter | R3
d | Hangs around at the window until somebody says something | mint | O
e | "Does a three-year-old need a ticket?" | peach | F1
f | Works out the price on a bill in the wallet | mint | F2
g | "Is the bike extra?" | peach | F1
h | Asks Bea for "the same as those people there" | mint | O
i | "Is this one still valid for the next?" | butter | R1
k | Shows Bea the ticket before going to the gate | mint | R3
l | Buys a second ticket, to be on the safe side | mint | F3
m | "I keep the paper until I'm home." | butter | R2
n | Turns the phone in the sun | mint | O
o | Magnifying glass app on the ticket | mint | R2
p | "I can't read that out here." | peach | F2
q | "The café should have oat milk." | sky | F3`,
      max: 6, free: true,
      goals: [
      { t: 'The notes about news of cancellations hang together', f: function (s, h) { return (h.same('a b c d')); } },
      { t: 'The questions about prices hang together', f: function (s, h) { return (h.same('e f g h')); } },
      { t: 'The doubts about whether a ticket is valid hang together', f: function (s, h) { return (h.same('i k l m')); } },
      { t: 'The notes about reading outdoors hang together', f: function (s, h) { return (h.same('n o p') && h.apart('a e i n')); } },
      { t: 'Each of the four groups has a statement as its name, at least four words', f: function (s, h) { return (['a', 'e', 'i', 'n'].every(function (k) { var g = h.of(k); return g && g.trim().split(/\s+/).length >= 4; })); } }
    ],
      hint: 'Choose a note and look for others that are about the same moment. What do a, b, c and d have in common? The oat milk may stay outside.',
      solution: `a b c d -> Islanders hear about cancellations from each other
e f g h -> Families can't work out the price
i k l m -> People don't know if a ticket is valid
n o p -> Outdoors nobody can read the screen`
    },
    {
      id: 'notes-to-themes-2',
      title: 'One note alone',
      instructions: `<p>"The café should have oat milk" fits into no group. What do you do with it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Put it into the group with the prices', why: 'It has nothing to do with it. Your groups get blurry.' },
      { text: 'Leave it alone and tell the café', why: 'It\'s no theme for this project, but somebody will be glad about it.' },
      { text: 'Throw it away, it disturbs the order', why: 'The thought is lost.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'When does a group get its name?', options: ['Before you start, so that everyone knows where things go', 'After the notes have found each other', 'After the report is finished'], answer: 1, explain: 'With names at the beginning, you only find what you expected.' },
    { q: 'Which heading is best?', options: ['Payment', 'Everything about prices and problems with payment', 'First-time visitors don\'t trust the price'], answer: 2, explain: 'A statement that one can agree or disagree with.' },
    { q: 'A group consists only of notes from Leila. What does it tell you?', options: ['It\'s one person\'s story up to now', 'It\'s a very strong theme that many share', 'It has to be deleted'], answer: 0, explain: 'Look for others who say the same, before you build on it.' }
  ],
  project:
  {
    id: 'notes-to-themes-p',
    title: 'Make your own wall',
    instructions: `<p>Collect at least fifteen notes on one question, for example "What annoys us about our kitchen?" from three people.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question, and who took part', placeholder: '...', rows: 4 }, { label: 'Your groups with names as statements', placeholder: '...', rows: 4 }, { label: 'Which note belonged to two groups? How did you decide?', placeholder: '...', rows: 4 }, { label: 'What surprised you?', placeholder: '...', rows: 4 }, { label: 'Which note contradicts one of your statements?', placeholder: '...', rows: 4 }],
    checklist: ['I found the names after the groups', 'No heading is only one word', 'In each group there are notes from at least two people'],
    model: `<p><b>Question:</b> what annoys us about our kitchen? Three flatmates, 17 notes.</p>
<p><b>Groups:</b> "Nobody knows whose food it is" (6). "The sink is the place where things wait" (5). "We buy things twice" (4). Two loners.</p>
<p><b>Two groups:</b> "Three open milks" belongs to food and to buying. I made a copy.</p>
<p><b>Surprise:</b> nobody complained about cleaning. It's about not knowing.</p>
<p><b>Contradiction:</b> "I like it that everything is shared." So labels alone won't please everybody.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
