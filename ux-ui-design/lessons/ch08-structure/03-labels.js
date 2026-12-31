window.LESSONS.push({
  id: 'labels',
  title: 'Names people understand',
  summary: 'Labels without company language.',
  sections: [
    {
      heading: '"Commercial"',
      html: `
<p>A menu item is a <b>promise</b>: "Behind me you'll find ...". With "Commercial", the passengers think of advertising. In fact, the freight prices are behind it.</p>
<p>Labels are the smallest texts in an interface and the ones that get the least time. They decide whether people click.</p>
`
    },
    {
      heading: 'Five kinds of bad labels',
      html: `
<ol><li><b>Company language:</b> "Passenger services", "Operations". These are departments.</li><li><b>Clever names:</b> "LanternLounge", "SeaSaw". Only those who invented it know what it is.</li><li><b>Everything and nothing:</b> "Solutions", "More", "Service", "Info".</li><li><b>Two that sound the same:</b> "Offers" and "Specials" next to each other.</li><li><b>Technical terms:</b> "Authenticate", "Synchronise".</li></ol>
<p>The test for a good label is simple: could someone say <b>beforehand</b> what they'll find behind it?</p>
`
    },
    {
      heading: 'Where good words come from',
      html: `
<ul><li>From <b>card sorting</b>: what did people call their group?</li><li>From <b>interviews and calls</b>: Bea hears "Is it sailing?" forty times a day. Nobody asks: "What's the operational status?"</li><li>From the <b>search terms</b> on the site: people type in their words.</li><li>From <b>others:</b> "Contact" is called that everywhere. Being different brings no advantage here.</li></ul>
`
    },
    {
      heading: 'Same kind, same form',
      html: `
<p>Labels next to each other should be built alike. "Buy a ticket, Timetable, Taking a dog, Where we are" jumps between verb, noun and question. "Tickets, Timetable, Dogs, Pier" can be taken in at a glance.</p>
<p>And: the most important word <b>first</b>. "Bicycles on board" rather than "Information about taking bicycles". On a phone, the end gets cut off.</p>
`,
      tip: 'Read your menu to somebody on the phone. If they ask "And what\'s that?", you\'ve found a bad label.'
    }
  ],
  exercises: [
    {
      id: 'labels-1',
      title: 'A menu that can be read',
      instructions: `<p>Rename the five menu items, so that a stranger knows what's behind them. Under each, it says what's really there.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Menu"
  a frame gap=2 border=line pad=12 radius=10
    m1 text "Operations" size=19 weight=700
    d1 text "Is it sailing today? Wind, delays" size=15 color=soft
  b frame gap=2 border=line pad=12 radius=10
    m2 text "Commercial" size=19 weight=700
    d2 text "What single tickets and the ten-trip card cost" size=15 color=soft
  c frame gap=2 border=line pad=12 radius=10
    m3 text "Ancillary items" size=19 weight=700
    d3 text "Bicycles, dogs, luggage" size=15 color=soft
  d frame gap=2 border=line pad=12 radius=10
    m4 text "Infrastructure" size=19 weight=700
    d4 text "Finding the pier, parking, toilets" size=15 color=soft`,
      can: { m1: ['text'], m2: ['text'], m3: ['text'], m4: ['text'] },
      goals: [
      { t: 'The first says whether the ferries sail', f: function (s, h) { return (/sail|today|status|running/i.test(h.text('m1')) && !/operation/i.test(h.text('m1'))); } },
      { t: 'The second says what it costs', f: function (s, h) { return (/price|cost|ticket|fare/i.test(h.text('m2'))); } },
      { t: 'The third names what you take along', f: function (s, h) { return (/bicycle|dog|luggage|bring|bike/i.test(h.text('m3'))); } },
      { t: 'The fourth is about the harbour', f: function (s, h) { return (/harbour|pier|parking|getting/i.test(h.text('m4'))); } },
      { t: 'None has more than four words', f: function (s, h) { return (['m1', 'm2', 'm3', 'm4'].every(function (i) { return h.text(i).trim().split(/\s+/).length <= 4; })); }, keep: true }
    ],
      hint: 'Take the words from the grey line below.',
      solution: `m1 "Sailing today"
m2 "Prices"
m3 "Bicycles, dogs, luggage"
m4 "Pier and parking"`
    },
    {
      id: 'labels-2',
      title: 'Priya likes "LanternPlus"',
      instructions: `<p>"It's a brand! Everybody remembers it." How do you settle it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You\'re the designer, so you decide', why: 'And tomorrow Priya decides.' },
      { text: 'Show both names to ten people and ask what they\'d expect behind it', why: 'Ten minutes at the pier. After that, nobody needs an opinion.' },
      { text: '"LanternPlus (ten-trip card)" as a compromise', why: 'Longer, and the clever part explains nothing.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s the test for a label?', options: ['It sounds good and fits the brand', 'You know beforehand what\'s behind it', 'It\'s understood after a short explanation by those who use it'], answer: 1, explain: 'A label is a promise.' },
    { q: 'Where do you find people\'s words?', options: ['In calls, searches and card sorting', 'In the organisation chart', 'In the marketing plan'], answer: 0, explain: 'That\'s where they speak for themselves.' },
    { q: 'What\'s wrong with "Offers" and "Specials" side by side?', options: ['Both are too short', 'They ought to be in capital letters, so that people notice them', 'Nobody knows the difference'], answer: 2, explain: 'Two promises that sound the same.' }
  ],
  project:
  {
    id: 'labels-p',
    title: 'Collect labels',
    instructions: `<p>Find five menu items or signs in your surroundings that you don't understand, and make them better.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five labels with their location', placeholder: '...', rows: 4 }, { label: 'What did you expect behind them?', placeholder: '...', rows: 4 }, { label: 'What\'s really behind them?', placeholder: '...', rows: 4 }, { label: 'Your new names', placeholder: '...', rows: 4 }, { label: 'One you asked somebody else about: what did they say?', placeholder: '...', rows: 4 }],
    checklist: ['None of my new names is longer than four words', 'I\'ve used words that people really say'],
    model: `<p><b>At the town hall:</b> "Citizen office", "Department 32", "Infopoint", "Service centre", "Cash office".</p>
<p>Department 32: I expected a floor. It's where you get a parking permit. New: "Parking permits".</p>
<p>"Citizen office" and "Service centre" sound the same. New: "Passports and registration" and "Everything else, please ask here".</p>
<p>My neighbour about "Infopoint": "That's where the leaflets are." It's the reception.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
