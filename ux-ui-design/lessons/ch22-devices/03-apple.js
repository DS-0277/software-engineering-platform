window.LESSONS.push({
  id: 'apple',
  title: 'Apple\'s way',
  summary: 'Bars, sheets, Liquid Glass and its readability.',
  sections: [
    {
      heading: '"Feels foreign"',
      html: `
<p>Kaya has built the app exactly like the website. On the iPhone, testers say: "Works, but feels foreign." Why? The back button is in another place, the date picker looks different, swiping doesn't work.</p>
<p>People have learned their phone <b>in thousands of hours</b>. If you use its building blocks, they already know your app. Apple describes them in the <b>Human Interface Guidelines (HIG)</b>. They're free, and well worth reading.</p>
`
    },
    {
      heading: 'What\'s typical',
      html: `
<ul><li><b>Sheets:</b> short tasks come up from below, and you push them away downwards. Two heights: half and full.</li><li><b>Text sizes with names</b> (Large Title, Body, Caption) that grow along with the person's setting: <b>Dynamic Type</b>. Body is 17 points.</li><li><b>System colours</b> with light and dark in one.</li><li><b>SF Symbols:</b> thousands of icons that match the font San Francisco.</li><li><b>Paying, signing in, map:</b> take Apple's building blocks.</li></ul>
`
    },
    {
      heading: 'Liquid Glass',
      html: `
<p>Since iOS 26 (autumn 2025), bars and buttons consist of a see-through "glass" in which the content behind shimmers. Many people found it beautiful but hard to read. Apple has improved it since: iOS 27 (autumn 2026) shows more solid surfaces and lets people reduce the effect (checked in December 2026).</p>
<p>For you, this means: use the <b>ready-made bars</b>, then the system takes care of contrast and "Reduce transparency". Never build glass yourself for texts to read. And check your page with a bright <b>and</b> a dark photo behind the bar.</p>
`,
      tip: 'Open Apple\'s own apps (Settings, Mail, Calendar) and look only at the structure: where\'s what? That\'s what your testers mean by "feels right".'
    }
  ],
  exercises: [
    {
      id: 'apple-1',
      title: 'Apple\'s building block or your own?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Apple\'s', 'Your own'],
      items: [
      { text: 'The date picker', bucket: 'Apple\'s', why: 'Everybody knows it, and it\'s accessible.' },
      { text: 'The ticket with the code', bucket: 'Your own', why: 'That\'s your content.' },
      { text: 'Bar with three areas', bucket: 'Apple\'s', why: 'Familiar place, familiar behaviour.' },
      { text: '"Share"', bucket: 'Apple\'s', why: 'With all the contacts and apps.' },
      { text: 'The picture of the three islands', bucket: 'Your own', why: 'Your character.' }
    ]
    },
    {
      id: 'apple-2',
      title: 'At home on the iPhone',
      instructions: `<p>The page looks like a website. Make it feel at home: back with the name of the page before on the left, large title, and "Cancel ticket" as a red text without an area.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Ticket"
  nav frame dir=row justify=end
    m icon name=menu size=24 alt="Menu"
  t text "TICKET DETAILS" size=16 weight=700
  c frame fill=sand radius=16 pad=16
    c1 text "09:40, pier 2" size=20 weight=700
  x button "Cancel ticket" kind=danger w=fill`,
      can: { nav: ['justify'], t: ['text', 'size', 'weight'], x: ['kind', 'color'] }, remove: ['m'], add: [['Back button', 'button "Text" kind=quiet', 'nav']], check: ['small', 'contrast'],
      goals: [
      { t: 'The three lines are gone', f: function (s, h) { return (!h.has('m')); } },
      { t: 'On the left there\'s a quiet button with the name of the page before ("Tickets")', f: function (s, h) { return (h.kids('nav').some(function (k) { return /tickets/i.test(h.text(k)) && h.left(k) <= 40; })); } },
      { t: 'A large title with at least 28, not in capitals', f: function (s, h) { return (+h.p('t', 'size') >= 28 && h.text('t') !== h.text('t').toUpperCase()); } },
      { t: '"Cancel ticket" is quiet, and red', f: function (s, h) { return (h.p('x', 'kind') === 'quiet' && h.p('x', 'color') === 'red'); } }
    ],
      hint: 'nav: justify=start. Title "Alder" at 32. The button: kind=quiet, color=red.',
      solution: `remove m
nav justify=start
add bk button "‹ Tickets" kind=quiet in nav
t "Alder"
t size=32
x kind=quiet color=red`
    },
    {
      id: 'apple-3',
      title: 'The brand has its own date picker with waves',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Use it, it\'s charming', why: 'And practise for the first time, for VoiceOver, for all languages ...' },
      { text: 'Take the system\'s, and put the waves on the ticket', why: 'Familiar where people work, charming where people look.' },
      { text: 'Both, depending on the page', why: 'Then nothing\'s familiar.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why use the system\'s building blocks?', options: ['People already know them', 'Because others are forbidden in the App Store', 'Because they\'re the only ones that can be adapted to a dark background'], answer: 0, explain: 'And they bring accessibility along.' },
    { q: 'Where does "Back" stand on the iPhone?', options: ['At the bottom right', 'At the top left, plus the swipe from the left edge', 'There\'s no fixed place for it, every app decides for itself where it fits'], answer: 1, explain: 'With the name of the page before.' },
    { q: 'What do you do about Liquid Glass?', options: ['Rebuild it for all texts', 'Avoid the whole system because of it', 'Use the ready-made bars, and test over bright and dark content'], answer: 2, explain: 'Then the system takes care of contrast.' }
  ],
  project:
  {
    id: 'apple-p',
    title: 'Collect Apple\'s way',
    instructions: `<p>Look at three of Apple's own apps (on a device, or in pictures).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Bars at the top and bottom: what\'s where?', placeholder: '...', rows: 4 }, { label: 'Where do sheets appear?', placeholder: '...', rows: 4 }, { label: 'How do they show something dangerous?', placeholder: '...', rows: 4 }, { label: 'Where\'s glass, and how well can you read it?', placeholder: '...', rows: 4 }, { label: 'Three things you take over for your project', placeholder: '...', rows: 4 }],
    checklist: ['I also looked at them with larger text'],
    model: `<p><b>Clock, Reminders, Maps.</b></p>
<p><b>Bars:</b> title large at the top left, + at the top right, areas at the bottom.</p>
<p><b>Sheets:</b> new reminder, new alarm. Pull down to close.</p>
<p><b>Dangerous:</b> "Delete alarm", red text in a row of its own at the bottom.</p>
<p><b>Glass:</b> in Maps above the map. Readable, but it flickers while driving.</p>
<p><b>For me:</b> large title "This week", sheet for "Swap", system time picker.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
