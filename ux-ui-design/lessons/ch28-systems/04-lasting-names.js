window.LESSONS.push({
  id: 'lasting-names',
  title: 'Names that last',
  summary: '"danger" instead of "red".',
  sections: [
    {
      heading: '"Blue" is green',
      html: `
<p>The old stylesheet of Lantern Ferries has a colour called <code>blue</code>. Its value is green. Six years ago, the company changed its colour, and somebody changed the value and not the name, because it was in 340 places. Since then, everybody new has learned in the first week: "Blue is green."</p>
<p><b>Names outlive values.</b> So name what doesn't change: the task.</p>
`
    },
    {
      heading: 'Four tests for a name',
      html: `
<ol><li><b>Change of look:</b> is it still right if the colour changes?</li><li><b>Phone test:</b> can you say it on the phone without spelling it?</li><li><b>Guess:</b> does somebody new guess correctly what it is?</li><li><b>Siblings:</b> does it fit with the others? <code>button-main</code>, <code>button-second</code>, <code>button-danger</code>, and not <code>deleteBtn</code>.</li></ol>
`
    },
    {
      heading: 'Order from large to small',
      html: `
<p>Names read more easily if they always have the same order: <b>what, which kind, which state, which property.</b></p>
<p><code>button-danger-hover-fill</code>: button, dangerous kind, mouse over it, area. Whoever knows one knows them all. And in lists, the relatives stand next to each other.</p>
`
    },
    {
      heading: 'Words that everybody knows',
      html: `
<p>Take the usual words, even if you could invent prettier ones: <i>button, field, card, dialog, tab, toast, badge</i>. People find them in tutorials, in other systems, in code. Check your list in the <b>component gallery</b> (component.gallery), which compares the names used by dozens of systems.</p>
<p>And write down the <b>words that aren't used:</b> "We say <i>dialog</i>. Not <i>modal, popup, lightbox</i>."</p>
`
    },
    {
      heading: 'Renaming something that exists',
      html: `
<ol><li>Introduce the new name, let the old one point to it.</li><li>Mark the old one as "out of date, use X".</li><li>Set a date, for example in six months.</li><li>Search and replace, then delete.</li></ol>
<p>Never everything at once overnight.</p>
`,
      tip: 'If you argue about a name for more than ten minutes, you probably haven\'t agreed on <b>what</b> it is. First clear that up. The name then usually comes by itself.'
    }
  ],
  exercises: [
    {
      id: 'lasting-names-1',
      title: 'Will it last?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Lasts', 'Doesn\'t last'],
      items: [
      { text: 'text-quiet', bucket: 'Lasts', why: 'Task.' },
      { text: 'grey-text', bucket: 'Doesn\'t last', why: 'At night it\'s beige.' },
      { text: 'space-l', bucket: 'Lasts', why: 'Step on a scale.' },
      { text: 'homepage-blue-new', bucket: 'Doesn\'t last', why: 'Place, colour and age in one name.' },
      { text: 'status-delayed', bucket: 'Lasts', why: 'Meaning.' },
      { text: 'button-left', bucket: 'Doesn\'t last', why: 'In Arabic, it\'s on the right.' }
    ]
    },
    {
      id: 'lasting-names-2',
      title: '`blue` is green',
      instructions: `<p>There are 340 places. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave it, everybody\'s got used to it', why: 'Everybody except the new ones.' },
      { text: 'Add brand, let blue point to it, replace it step by step, delete it in June', why: 'Calm and with a date.' },
      { text: 'Rename everything tonight', why: 'And tomorrow three teams are standing still.' }
    ],
      answer: 1
    },
    {
      id: 'lasting-names-3',
      title: 'Rename safely',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Agree on the new name and write down why', 'Introduce the new name with the same value', 'Let the old name point to the new one and mark it as out of date', 'Replace it in all products', 'Delete the old name on the date agreed']
    }
  ],
  quiz: [
    { q: 'Why is <code>danger</code> better than <code>red</code>?', options: ['The task stays, the colour may change', 'It\'s a stronger word', 'Because browsers understand it better and can colour the button without further code'], answer: 0, explain: '"Blue is green" happens otherwise.' },
    { q: 'A name contains the place: <code>button-left</code>. What\'s the problem?', options: ['It\'s too short', 'Names mustn\'t contain a hyphen when they\'re used in Figma and in the code as well', 'The place changes: on the phone, in Arabic, in the next design'], answer: 2, explain: 'Name what stays.' },
    { q: 'How do you replace an old name in 340 places?', options: ['All at once on Friday evening, when nobody\'s working and nobody can be disturbed by it', 'Introduce the new one, let the old one point to it, replace, delete on a date', 'Never'], answer: 1, explain: 'Calmly, with a date.' }
  ],
  project:
  {
    id: 'lasting-names-p',
    title: 'A list of names',
    instructions: `<p>Name the parts and tokens of your project, and test the names.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Eight names in the same order: what, kind, state', placeholder: '...', rows: 4 }, { label: 'Which one fails the "change of look" test? The new name', placeholder: '...', rows: 4 }, { label: 'Words that you use, and words that you don\'t', placeholder: '...', rows: 4 }, { label: 'What did somebody guess who doesn\'t know the project?', placeholder: '...', rows: 4 }, { label: 'How would you replace an old name?', placeholder: '...', rows: 4 }],
    checklist: ['No name contains a colour, a place or a number of pixels'],
    model: `<p><code>button-main</code>, <code>button-second</code>, <code>day-row</code>, <code>day-row-done</code>, <code>bin-tag-paper</code>, <code>bin-tag-glass</code>, <code>message-info</code>, <code>message-warning</code>.</p>
<p><b>Failed:</b> <code>green-row</code> became <code>day-row-done</code>.</p>
<p><b>We say</b> "swap". Not "exchange, trade, switch".</p>
<p><b>Guessed:</b> "bin-tag" was taken for a price tag. Still kept, explained in the description.</p>
<p><b>Replace:</b> alias, a mark, end of March.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
