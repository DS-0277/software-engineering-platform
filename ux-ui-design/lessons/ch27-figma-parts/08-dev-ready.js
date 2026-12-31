window.LESSONS.push({
  id: 'dev-ready',
  title: 'Ready for a developer',
  summary: 'Dev Mode, notes and links to code.',
  sections: [
    {
      heading: '"Where\'s the design?" "In the file."',
      html: `
<p>Theo opens a link and lands in a sea of 140 frames. Some have a green tick, some are crossed out, one's called "Theo please DON'T take this one". Handing over isn't "sending the link". It means: <b>this here, in this state, with these answers.</b></p>
`
    },
    {
      heading: 'What Dev Mode does',
      html: `
<p><b>Dev Mode</b> is a view of the same file for developers: click a part and see distances, values, variable names, the component with its properties, and code to copy. It's part of the paid plans (checked in December 2026). Without it, you still have: "Alt + pointing" for the distances, comments, and a page with notes.</p>
<ul><li><b>Status "Ready for dev":</b> put a mark on a frame or a section, and the others know what counts.</li><li><b>Annotations:</b> notes pinned to a part.</li><li><b>Comparing versions:</b> what has changed since yesterday?</li><li><b>Code Connect:</b> shows the <b>real</b> code of your own component instead of a suggestion made by Figma.</li></ul>
<p>Take the code that Figma suggests as a <b>hint, not as a finished thing</b>. It knows the distances, but not the meaning: a heading doesn't become an <code>h1</code> by itself.</p>
`
    },
    {
      heading: 'And with AI tools',
      html: `
<p>Since 2025, coding assistants have been able to read a Figma file directly, through a connection called <b>MCP</b>. They then see variables and components instead of a screenshot. The result's only as good as the file: with proper names and auto layout, something useful comes out. With "Frame 427", porridge does. (More in Chapter 30.)</p>
`
    },
    {
      heading: 'The six answers',
      html: `
<p>What a picture doesn't show has to be written beside it:</p>
<ol><li><b>States:</b> loading, empty, error, full?</li><li><b>Behaviour:</b> what happens on a tap, how does it move?</li><li><b>Limits:</b> longest name, 0 and 1,000 entries?</li><li><b>Widths:</b> what happens in between?</li><li><b>Accessibility:</b> names, order, roles (Chapter 23)?</li><li><b>Where from?</b> Which data's real, which is made up?</li></ol>
`,
      tip: 'The best handover is a conversation of twenty minutes in front of the file. The notes are for the time afterwards, when you\'re not there.'
    }
  ],
  exercises: [
    {
      id: 'dev-ready-1',
      title: 'Notes for Theo',
      instructions: `<p>The page "Tern, 10:15" is ready. Answer the questions that the picture leaves open.</p>`,
      kind: 'doc',
      title: 'Notes on the page "Sailing"', facts: '<b>States:</b> loading (grey bars), full (button becomes "Other sailings"), cancelled (red message at the top), no signal (last known state with a time). <b>Limits:</b> longest name of a pier 24 characters, breaks into 2 lines. <b>Width:</b> card fills, at most 480, then centred. <b>Accessibility:</b> title is a level 1 heading, order: title, card, button, link. A change of the number of places is read out politely.',
parts: [
  { id: 'st', label: 'States: which ones exist besides the normal one?', hint: 'At least three.', rows: 4, need: [[['loading'], 'loading'], [['full'], 'full'], [['cancel'], 'cancelled'], [['signal', 'offline'], 'no signal']] },
  { id: 'lim', label: 'Limits and widths', hint: 'Longest text, maximum width.', rows: 3, need: [[['480'], 'the maximum width'], [['two lines', '2 lines', 'break', 'wrap'], 'what happens with a long name']] },
  { id: 'a11y', label: 'Accessibility', hint: 'Heading, order, what\'s read out.', rows: 3, need: [[['heading', 'h1'], 'the heading'], [['order', 'title, card'], 'the order'], [['read out', 'announce'], 'what is read out']] }
],
check: ['Theo doesn\'t have to guess at any point.', 'What I don\'t know yet is written down as a question.'],
      solution: `st: Loading: grey bars. Full: the button becomes "Other sailings". Cancelled: a red message at the top. No signal: last known state with its time.
lim: The card fills the width, at most 480 pixels, then it's centred. Long names of piers break into two lines.
a11y: The title is a heading of level 1. Order: title, card, button, link. If the number of places changes, it's read out politely.`
    },
    {
      id: 'dev-ready-2',
      title: 'Visible in Dev Mode, or do you have to say it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Visible', 'Say it'],
      items: [
      { text: 'The distance between card and button', bucket: 'Visible', why: 'Measured.' },
      { text: 'What happens if there\'s no signal', bucket: 'Say it', why: 'Behaviour.' },
      { text: 'The name of the colour variable', bucket: 'Visible', why: '<code>accent</code>.' },
      { text: 'That the title is a level 1 heading', bucket: 'Say it', why: 'Meaning.' },
      { text: 'Which component and which variant', bucket: 'Visible', why: 'Properties.' },
      { text: 'That the number 9 is only an example', bucket: 'Say it', why: 'Made-up data.' }
    ]
    },
    {
      id: 'dev-ready-3',
      title: 'Theo has copied the code from Figma',
      instructions: `<p>The page looks right, but the screen reader reads "Text, text, text". Whose fault is it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nobody\'s alone: the meaning (heading, button) has to be in the notes, and somebody has to check it', why: 'Roles don\'t fall out of a drawing.' },
      { text: 'The screen reader\'s', why: 'It reads what\'s there.' },
      { text: 'Figma\'s', why: 'It only shows shapes.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a developer NOT see in Dev Mode by themselves?', options: ['The distances', 'What happens on an error, and what\'s meant by a heading', 'The names of the colours and the properties of the component that was used'], answer: 1, explain: 'Meaning and behaviour belong in the notes.' },
    { q: 'How do you treat the code that Figma suggests?', options: ['As a hint about values, not as a finished page', 'Copy it in, it\'s from the maker of the tool', 'Ignore it completely, as code that has been made by a tool can never be of any use'], answer: 0, explain: 'It knows distances, but no meaning.' },
    { q: 'What does "Ready for dev" on a frame mean?', options: ['That the designer is on holiday from now on and can\'t be asked any more questions', 'That it\'s pretty', 'That this state counts, with all states and notes'], answer: 2, explain: 'Everything else is still in progress.' }
  ],
  project:
  {
    id: 'dev-ready-p',
    title: 'Make a page ready',
    instructions: `<p>Prepare one page of your project so that somebody else could build it without asking.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page, which states are drawn?', placeholder: '...', rows: 4 }, { label: 'Behaviour and motion', placeholder: '...', rows: 4 }, { label: 'Limits: longest text, zero and many entries, widths', placeholder: '...', rows: 4 }, { label: 'Accessibility: names, order, roles', placeholder: '...', rows: 4 }, { label: 'What\'s still open?', placeholder: '...', rows: 4 }],
    checklist: ['I let somebody read it, and noted down their first question'],
    model: `<p><b>Tonight.</b> States: normal, done, somebody has swapped, no signal.</p>
<p><b>Behaviour:</b> "Done" turns into a tick in 200 ms, "Undo" stays for 10 seconds.</p>
<p><b>Limits:</b> name up to 30 characters, then two lines. Two bins at once: two cards.</p>
<p><b>Accessibility:</b> h1 "Tonight", then card, "Done", "Swap". "Saved" is read out.</p>
<p><b>Open:</b> what if nobody lives in the flat any more?</p>
<p><b>First question from Alex:</b> "Does the tick come before or after saving?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
