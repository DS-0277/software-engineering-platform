window.LESSONS.push({
  id: 'other-tools',
  title: 'Other tools',
  summary: 'Penpot, Sketch, Framer, and when to use them.',
  sections: [
    {
      heading: '"We don\'t use Figma here"',
      html: `
<p>You start at a new company, and they work with Sketch. Or the authority only allows software that runs on its own servers. Bad luck? No. If you've understood frame, auto layout, component and variable, it takes you a week.</p>
`
    },
    {
      heading: 'The most important ones',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>Strong at</th><th>Runs on</th><th>Costs roughly</th></tr><tr><td><b>Figma</b></td><td>working together, components, handover</td><td>browser, Mac, Windows</td><td>free to start, then per person</td></tr><tr><td><b>Penpot</b></td><td>open source, own server, close to CSS</td><td>browser</td><td>free for small teams, then from $7 per editor a month</td></tr><tr><td><b>Sketch</b></td><td>native Mac app, offline</td><td>Mac</td><td>$12 a month, or $120 once</td></tr><tr><td><b>Framer</b></td><td>real websites without code</td><td>browser, Mac, Windows</td><td>free to try, then from $10 a month per site</td></tr><tr><td><b>Lunacy</b></td><td>free, offline, reads Sketch files</td><td>Windows, Mac, Linux</td><td>free</td></tr><tr><td><b>FigJam, Miro, Mural</b></td><td>workshops, flows, sticky notes</td><td>browser</td><td>free to start</td></tr><tr><td><b>ProtoPie, Principle</b></td><td>very detailed motion</td><td>Mac, Windows (ProtoPie)</td><td>different</td></tr></table></div>
<p>(Checked in December 2026. Prices and plans change quickly.) Adobe XD, which you still find in many tutorials, is no longer being developed.</p>
`
    },
    {
      heading: 'Pen, paper, code',
      html: `
<ul><li><b>Paper</b> is unbeatable for the first ten ideas (Chapter 10).</li><li><b>Code</b> is sometimes the best prototype: for real data, long lists, forms, and everything that has to react. A designer who can change HTML and CSS a little doesn't have to wait for it.</li><li><b>AI tools</b> make drafts from a sentence. More about that in Chapter 30.</li></ul>
`
    },
    {
      heading: 'Changing over',
      html: `
<p>Most tools can read the files of the others, with losses: components, variables and prototypes suffer. Therefore: move over the <b>library</b> first, by hand and tidied up. Then only the screens that are being worked on. The rest stays in the archive.</p>
`,
      tip: 'Never write only "Figma" in an application. Write what you can do with it: "Library with 40 components, used by three teams."'
    }
  ],
  exercises: [
    {
      id: 'other-tools-1',
      title: 'The company wants to change tools',
      instructions: `<p>"Penpot is free, we're moving over tomorrow!" What do you ask first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Who\'s working with it, what\'s connected to it, and what does the move cost in hours?"', why: 'The licence is often the smallest item.' },
      { text: '"Can we use both for ever?"', why: 'Then there are two truths.' },
      { text: '"Which one has the nicer colours?"', why: 'Hardly important.' }
    ],
      answer: 0
    },
    {
      id: 'other-tools-2',
      title: 'Which kind of tool do you take?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Paper', 'Design tool', 'Code', 'Whiteboard'],
      items: [
      { text: 'Ten ideas in ten minutes', bucket: 'Paper', why: 'Quick and rough.' },
      { text: 'The 14 states of a button', bucket: 'Design tool', why: 'Exact and reusable.' },
      { text: 'A table with 5,000 real bookings', bucket: 'Code', why: 'Real data, real behaviour.' },
      { text: 'User flow together with Sunil and Bea', bucket: 'Whiteboard', why: 'Everybody can move notes.' },
      { text: 'Handover with distances and variables', bucket: 'Design tool', why: 'Can be inspected.' },
      { text: 'How does it feel when the list sticks while scrolling?', bucket: 'Code', why: 'Only real scrolling shows that.' }
    ]
    }
  ],
  quiz: [
    { q: 'An authority wants open software on its own server. Which tool fits?', options: ['Penpot', 'Sketch', 'Framer, because the website is then published by the authority itself straight away'], answer: 0, explain: 'Open source, and you can run it yourself.' },
    { q: 'What carries over from Figma to any other tool?', options: ['The keyboard shortcuts, all of them', 'The files, completely and without any loss', 'The ideas: frame, auto layout, component, variable'], answer: 2, explain: 'That\'s why you learn those first.' },
    { q: 'When is code the best prototype?', options: ['Always, because in the end it all becomes code anyway and you save one step', 'When it\'s about real data or real behaviour', 'When there\'s no designer'], answer: 1, explain: 'Long tables, forms, sticky headings.' }
  ],
  project:
  {
    id: 'other-tools-p',
    title: 'Choose your tools',
    instructions: `<p>Decide what your project needs, and why.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who works on it, on which devices?', placeholder: '...', rows: 4 }, { label: 'What comes out at the end: pictures, a prototype, a website?', placeholder: '...', rows: 4 }, { label: 'Two candidates compared: cost, data, strengths', placeholder: '...', rows: 4 }, { label: 'Your choice, with one sentence for the reason', placeholder: '...', rows: 4 }, { label: 'Under which circumstances would you change?', placeholder: '...', rows: 4 }],
    checklist: ['The first question was about people, not about features'],
    model: `<p><b>Two people, one Mac, one Windows laptop.</b> At the end: a clickable prototype and a handover.</p>
<p><b>Figma:</b> 3 files free, both computers. <b>Penpot:</b> free, open, fewer tutorials.</p>
<p><b>Choice:</b> Figma, because Jo knows it already.</p>
<p><b>Change:</b> if we need more than three files, or if the housing association wants its own server.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
