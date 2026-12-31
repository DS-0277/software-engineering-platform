window.LESSONS.push({
  id: 'type-scale',
  title: 'A type scale',
  summary: 'A few sizes with clear jobs.',
  sections: [
    {
      heading: 'Eleven sizes',
      html: `
<p>Theo has counted: the old app uses 11 different letter sizes, among them 13, 14, 15 and 16. Nobody can tell 14 from 15. And nobody knows which one belongs where.</p>
<p>A <b>type scale</b> is a short list of sizes, each with a <b>name and a job</b>. As with spacing: fewer decisions, more calm.</p>
<div class="tbl"><table><tr><th>Name</th><th>Size / line height</th><th>Job</th></tr><tr><td>Display</td><td>48 / 1.1</td><td>The one large figure: the departure</td></tr><tr><td>Title</td><td>28 / 1.2</td><td>Heading of the page</td></tr><tr><td>Heading</td><td>20 / 1.3</td><td>Heading of a section, name in a list</td></tr><tr><td>Body</td><td>16 / 1.5</td><td>Everything else</td></tr><tr><td>Small</td><td>14 / 1.4</td><td>Notes, labels. Nothing below that</td></tr></table></div>
`
    },
    {
      heading: 'Where do the figures come from?',
      html: `
<p>Often from a <b>ratio</b>: each step is larger than the previous one by the same factor. 1.2 (gentle, for dense apps), 1.25 (all-rounder), 1.333 (lively, for web pages with a lot of room). Then you round to whole numbers.</p>
<p>This way the steps are clearly different, and they look like a family. But the ratio is a tool, not a law. If the departure should be 48, it's 48.</p>
`
    },
    {
      heading: 'Weight and colour are part of it',
      html: `
<p>You don't need a new size for everything. With <b>two weights</b> (regular and bold) and <b>two text colours</b> (dark, softer), five sizes become enough for almost everything. A label: Small, softer. A price: Body, bold.</p>
<p>In Figma, such sets are called <b>text styles</b>, in code they're <b>tokens</b>. If you change "Body" once, it changes everywhere. More in Chapters 26 and 28.</p>
`,
      tip: 'On the phone, use the same names with slightly smaller figures: Display 40 rather than 48. The names stay, the figures adapt.'
    }
  ],
  exercises: [
    {
      id: 'type-scale-1',
      title: 'Clean up the sizes',
      instructions: `<p>Six different sizes, all of them close together. Bring them down to four from the scale: 48, 28, 16, 14. Each has a job.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Ticket"
  t text "Your ticket" size=22 weight=700
  time text "09:40" size=24 weight=700
  dest text "to Alder, pier 2" size=17
  arr text "arrives 10:15" size=15
  nr text "Booking number LF-4827" size=13
  tip text "Show this screen to the crew" size=18`,
      can: { '*': ['size', 'weight'] }, check: ['small'],
      goals: [
      { t: 'Only sizes from the scale: 48, 28, 16, 14', f: function (s, h) { return (h.sizes.every(function (z) { return [48, 28, 16, 14].indexOf(z) >= 0; })); } },
      { t: 'The departure is the large figure', f: function (s, h) { return (h.p('time', 'size') === 48); } },
      { t: 'One title', f: function (s, h) { return (h.p('t', 'size') === 28); } },
      { t: 'Everything you read as a sentence is body text', f: function (s, h) { return (['dest', 'arr', 'tip'].every(function (k) { return h.p(k, 'size') === 16; })); } }
    ],
      hint: 'The booking number is a note: 14.',
      solution: `t size=28
time size=48
dest size=16
arr size=16
nr size=14
tip size=16`
    },
    {
      id: 'type-scale-2',
      title: 'Which step?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Display', 'Title', 'Heading', 'Body', 'Small'],
      items: [
      { text: '"09:40" on the ticket', bucket: 'Display', why: 'The one thing that\'s read from a distance.' },
      { text: '"Buy a ticket" at the top of the page', bucket: 'Title', why: 'One per page.' },
      { text: '"Outward journey" above a group', bucket: 'Heading', why: 'Divides the page.' },
      { text: '"Please be at the pier ten minutes before departure."', bucket: 'Body', why: 'A sentence to read.' },
      { text: '"All prices include tax"', bucket: 'Small', why: 'A note, and still readable.' },
      { text: 'The name in an input field', bucket: 'Body', why: '16 at least.' }
    ]
    },
    {
      id: 'type-scale-3',
      title: '"It needs a 15 here"',
      instructions: `<p>In one place, 16 is too large and 14 is too small. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take 15 only here', why: '"Only here" is written eleven times in the old app.' },
      { text: 'Add 15 to the scale', why: 'Then 13 and 17 will follow.' },
      { text: 'Take 14 or 16 and work with weight, colour or space', why: 'Often it isn\'t the size at all that\'s bothering you.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s part of a type scale?', options: ['As many sizes as possible, so there\'s one for every case', 'A few sizes, each with a job', 'Exactly one size for each page of the website'], answer: 1, explain: 'With names, so that everybody means the same thing.' },
    { q: 'What does a ratio of 1.25 mean?', options: ['The line height is 1.25', 'Headings are a quarter bolder than the text around them', 'Every step is a quarter larger than the last'], answer: 2, explain: '16, 20, 25, 31 ...' },
    { q: 'Two sizes are 15 and 16. What\'s the problem?', options: ['Nobody sees the difference', 'They can\'t be displayed side by side', 'One of them is always blurred on screens with a low resolution'], answer: 0, explain: 'A difference has to be visible, or it only causes unrest.' }
  ],
  project:
  {
    id: 'type-scale-p',
    title: 'Your type scale',
    instructions: `<p>Make a scale for your project with at most five steps.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Names, sizes, line heights, weights', placeholder: '...', rows: 4 }, { label: 'What\'s each one for, with an example?', placeholder: '...', rows: 4 }, { label: 'How did you arrive at the figures?', placeholder: '...', rows: 4 }, { label: 'One screen rebuilt with it: what has changed?', placeholder: '...', rows: 4 }],
    checklist: ['Every step can be told apart at a glance', 'Nothing\'s smaller than 14'],
    model: `<p><b>Names:</b> Name 40 / 1.1 bold. Week 22 / 1.25 bold. Text 16 / 1.5. Note 14 / 1.4.</p>
<p><b>For:</b> Name: "Jo". Week: "Until Sunday, 14 June". Text: "The bin goes out on Tuesday evening." Note: "Questions? Ground floor, left."</p>
<p><b>Figures:</b> ratio of about 1.35, then rounded. I made the name larger, because it has to be readable from the stairs.</p>
<p><b>Changed:</b> "Whose turn is it?" is no longer larger than the answer.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
