window.LESSONS.push({
  id: 'storm-day',
  title: 'The storm day',
  summary: 'Cancelled ferries on the phone, the website and the big display.',
  sections: [
    {
      heading: '07:40, wind force 9',
      html: `
<p>Sunil puts down the phone. "Tern is cancelled from 10 o'clock on. Alder is sailing until noon, then we'll see." On the pier, there are 80 people. Another 300 are on their way. <b>You have 20 minutes and four channels:</b> website, app message, the big display on the pier, and Bea's telephone.</p>
<p>Try out the day in the simulator first. The three parts after it are waiting under <b>Practice</b>.</p>
`
    },
    {
      heading: 'Part 1: the words, for everybody',
      html: `
<p>Before you draw anything, the message has to be right. It needs four things: <b>what</b> (which ferries), <b>why</b> (in one word), <b>what now</b> (next possibility), <b>money</b>.</p>
`
    },
    {
      heading: 'Part 2: the big display',
      html: `
<p>Six metres wide, read from 30 metres, in the rain, by people with suitcases. It can't be tapped. Large, few, strong contrast, and never colour alone.</p>
`
    },
    {
      heading: 'Part 3: on the phone',
      html: `
<p>Marek has a ticket for 10:15, sitting on the bus with two children. The message comes. Marek taps on it. What does the screen show?</p>
`
    },
    {
      heading: 'The evening of the storm',
      html: `
<p>At 18:00, there's tea at Bea's window. 22 calls instead of the 190 of the last storm. One passenger had still come for nothing, without a phone, and at the bus stop nobody had put up a sign. <b>That goes onto the list for the next storm.</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'storm-day-1',
      title: 'One message, four channels',
      instructions: `<p>Write the message so that it fits everywhere.</p>`,
      kind: 'doc',
      title: 'Storm message', facts: '<b>07:40:</b> wind force 9. <b>Tern:</b> all sailings from 10:00 cancelled today. <b>Alder:</b> sails until 12:00, then a new decision at 11:30. <b>Rowan:</b> sails with up to 20 minutes\' delay. <b>Tickets:</b> valid tomorrow as well, or money back in the app. <b>Next decision for Tern:</b> tomorrow 06:00. <b>Bea:</b> 555 0142.',
parts: [
  { id: 'web', label: 'Website: heading and two sentences', hint: 'What, why, what now, money.', rows: 3, need: [[['Tern'], 'which island'], [['storm', 'wind'], 'why'], [['tomorrow', 'back'], 'what now, or money']] },
  { id: 'push', label: 'Message on the phone', hint: 'At most 20 words.', rows: 2, need: [[{ max: 20 }, 'at most 20 words'], [['Tern'], 'Tern'], [['ticket', 'money'], 'the ticket']] },
  { id: 'big', label: 'Big display: must be read in 3 seconds', hint: 'At most 8 words.', rows: 2, need: [[{ max: 8 }, 'at most 8 words'], [['Tern'], 'Tern'], [['cancelled', 'not sailing', 'no ferry'], 'what\'s wrong']] },
  { id: 'bea', label: 'Bea\'s answer on the telephone', hint: 'One friendly sentence, with the time of the next decision.', rows: 2, need: [[{ number: true }, 'a time'], [{ not: ['unfortunately, due to operational'] }, 'no official language']] }
],
check: ['Nobody has to ask: and my ticket?', 'It says when there\'ll be news.'],
      solution: `web: No ferries to Tern today: storm. Your ticket is also valid tomorrow, or you can get your money back in the app. We'll decide about tomorrow at 06:00.
push: Your 10:15 to Tern isn't sailing: storm. Your ticket is valid tomorrow, or tap here for your money back.
big: Tern cancelled today: storm. Alder until 12:00.
bea: There's no ferry to Tern today because of the storm, and at 06:00 tomorrow we'll know more.`
    },
    {
      id: 'storm-day-2',
      title: 'The display on the pier',
      instructions: `<p>Turn the timetable into a storm display.</p>`,
      kind: 'frame',
      design: `s frame w=640 pad=20 gap=10 title="Pier display" fill=dusk
  h text "Welcome to Lantern Ferries! Enjoy your trip" size=16 color=cream
  a frame dir=row gap=16 pad=10 align=center w=fill justify=between
    a1 text "Tern 10:15" size=18 color=cream
    a2 text "x" size=18 color=#a5321f
  c frame dir=row gap=16 pad=10 align=center w=fill justify=between
    c1 text "Alder 11:00" size=18 color=cream
    c2 text "ok" size=18 color=#4d6b2b
  r frame dir=row gap=16 pad=10 align=center w=fill justify=between
    r1 text "Rowan 11:30" size=18 color=cream
    r2 text "~" size=18 color=#8a6a12`,
      can: { '*': ['text', 'size', 'weight', 'color', 'fill', 'pad', 'radius', 'gap'] }, lock: ['s'], add: [['Icon', 'icon name=warn size=36 color=butter', '?'], ['Text', 'text "Text" size=28 color=cream', '?']], order: true, remove: true, check: ['contrast'],
      goals: [
      { t: 'The first line says what matters today: storm or wind', f: function (s, h) { return (/storm|wind/i.test(h.text('h')) && +h.p('h', 'size') >= 36); } },
      { t: 'The sailings are at least 32', f: function (s, h) { return (['a1', 'c1', 'r1'].every(function (x) { return +h.p(x, 'size') >= 32; })); } },
      { t: 'Every state is a word, no longer only a sign: cancelled, sailing, late', f: function (s, h) { return (/cancel|not sailing/i.test(h.text('a2')) && /sail|on time|until/i.test(h.text('c2')) && /late|delay|min/i.test(h.text('r2'))); } },
      { t: 'Everything can be read from afar: contrast at least 7', f: function (s, h) { return (h.all('text').every(function (n) { return h.con(n.id) >= 7; })); } },
      { t: 'The display says where to get help or when there\'s news', f: function (s, h) { return (h.all('text').some(function (n) { return /window|555|news|06:00|11:30/i.test(h.text(n.id)) && n.id !== 'r1'; })); } }
    ],
      hint: 'Colours that are readable on the dark: cream, butter, peach, mint. States: "cancelled", "sailing until 12:00", "20 min late".',
      solution: `h "Storm: no ferries to Tern"
h size=40 weight=700
a1 size=34
a2 "cancelled"
a2 size=34 weight=700 color=peach
c1 size=34
c2 "sailing"
c2 size=34 color=mint
r1 size=34
r2 "20 min late"
r2 size=34 color=butter
add n text "News at 11:30. Help: window 1" size=28 color=cream in s`
    },
    {
      id: 'storm-day-3',
      title: 'Your ticket in the storm',
      instructions: `<p>One screen, one task: decide what happens to the ticket.</p>`,
      kind: 'frame',
      design: `var accent #17695f
var danger #a5321f
s frame w=360 pad=20 gap=16 title="Your ticket"
  h text "Error 503" size=20
  p text "Trip LF-4827 status: CANCELLED_WX" size=14
  b button "OK" kind=main`,
      can: { '*': ['text', 'size', 'weight', 'color', 'fill', 'kind', 'w', 'h', 'pad', 'gap', 'radius', 'border'] }, lock: ['s'], vars: ['accent', 'danger'], add: [['Text', 'text "Text"', '?'], ['Button', 'button "Button" kind=second w=fill', '?'], ['Icon', 'icon name=warn size=28 color=$danger', '?'], ['Area', 'frame fill=peach pad=14 radius=10 gap=6 w=fill', 's']], order: true, remove: true, check: ['contrast', 'small', 'target', 'name'],
      goals: [
      { t: 'The heading says what has happened, without a code', f: function (s, h) { return (!/error|503/i.test(h.text('h')) && /tern|10:15|sailing|cancel/i.test(h.text('h')) && +h.p('h', 'size') >= 22); } },
      { t: 'No technical language anywhere', f: function (s, h) { return (!h.all('text').some(function (n) { return /_|status|503/i.test(h.text(n.id)); })); } },
      { t: 'Two ways on: travel another time, and money back', f: function (s, h) { return (h.all('button').length >= 2 && h.all('button').some(function (n) { return /tomorrow|another|change|later/i.test(h.text(n.id)); }) && h.all('button').some(function (n) { return /money|refund|\$\d+ back/i.test(h.text(n.id)); })); } },
      { t: 'Exactly one of the buttons is the main one', f: function (s, h) { return (h.all('button').length >= 2 && h.all('button').filter(function (n) { return n.p.kind === 'main'; }).length === 1); } },
      { t: 'All text is at least 16 and can be read', f: function (s, h) { return (!h.issues('contrast').length && h.all('text').every(function (n) { return +h.p(n.id, 'size') >= 16; })); } }
    ],
      hint: 'Heading: "The 10:15 to Tern isn\'t sailing". Text: "Storm. Your ticket for four stays valid." Buttons: "Travel tomorrow" (main) and "Get $51 back" (second).',
      solution: `h "The 10:15 to Tern isn't sailing"
h size=26 weight=700
p "Storm. Your ticket for four stays valid."
p size=17
b "Travel tomorrow"
b w=fill
add m button "Get $51 back" kind=second w=fill in s`
    },
    {
      id: 'storm-day-4',
      title: 'Where does it belong first?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Big display', 'Message on the phone', 'Website, at the top'],
      items: [
      { text: '"Tern cancelled" for people with suitcases on the pier', bucket: 'Big display', why: 'They\'re standing there now.' },
      { text: 'Who has a ticket and is still at home', bucket: 'Message on the phone', why: 'Before they leave.' },
      { text: 'Who\'s just looking whether it\'s sailing', bucket: 'Website, at the top', why: 'No ticket yet.' },
      { text: '"Your ticket is valid tomorrow"', bucket: 'Message on the phone', why: 'Personal.' },
      { text: 'All islands at a glance, with a time', bucket: 'Website, at the top', why: 'For everybody.' },
      { text: 'Where to get help here', bucket: 'Big display', why: 'Window 1.' }
    ]
    },
    {
      id: 'storm-day-5',
      title: 'Sunil says at 09:10: "Perhaps the 14:00 will sail after all"',
      instructions: `<p>Do you write that?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, so that nobody gets confused', why: 'Then they ring Bea.' },
      { text: '"The 14:00 will probably sail!"', why: '200 people set off.' },
      { text: '"Still cancelled. New decision at 12:00."', why: 'True, and people know when to look again.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What belongs in every message about a cancellation?', options: ['An apology in three sentences', 'What, why, what now, and what happens to the ticket', 'The exact wind speeds of the last 24 hours, so that everybody can understand the decision'], answer: 1, explain: '"What now?" saves the most calls.' },
    { q: 'What applies to a display that\'s read from 30 metres?', options: ['Few words, very large, strong contrast, states as words', 'The same content as on the phone, only bigger', 'As much as possible, since there\'s plenty of room on it and people have to wait there anyway'], answer: 0, explain: 'Three seconds, in the rain.' },
    { q: 'When\'s the first message sent?', options: ['When everything has been cleared up', 'As soon as the first people have complained, since before that nobody would have been interested', 'As soon as it\'s decided, even if details are still missing'], answer: 2, explain: '"New decision at 11:30" is information, too.' }
  ],
  project:
  {
    id: 'storm-day-p',
    title: 'Your storm plan',
    instructions: `<p>Write a plan for the worst day of a product that you know.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What\'s the "storm" there?', placeholder: '...', rows: 4 }, { label: 'Who\'s affected, and where are they at that moment?', placeholder: '...', rows: 4 }, { label: 'Channels, and the message for each', placeholder: '...', rows: 4 }, { label: 'Who decides, who writes, who checks?', placeholder: '...', rows: 4 }, { label: 'What will be on the list after the first time?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a way on for people without a smartphone, too'],
    model: `<p><b>School, snow.</b> Affected: parents at 6:30, children on the way, the kitchen.</p>
<p><b>Channels:</b> text message ("No school today. Care from 7:30 for those who need it."), website, sign at the gate, radio.</p>
<p><b>Decides:</b> head at 6:00. <b>Writes:</b> secretary's office from a template. <b>Checks:</b> a second person, two minutes.</p>
<p><b>List:</b> bus company forgot. Telephone chain for three families without a mobile phone.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
