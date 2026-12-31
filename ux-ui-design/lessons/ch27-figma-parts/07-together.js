window.LESSONS.push({
  id: 'together',
  title: 'Working together',
  summary: 'Comments, branches, libraries, versions.',
  sections: [
    {
      heading: 'Three people in one file',
      html: `
<p>Noor changes the button. At the same moment, Mai is building a page with it. Priya's correcting texts. On the screen, three pointers with names are flying about. Wonderful, as long as everybody knows <b>which version counts</b>.</p>
`
    },
    {
      heading: 'The four tools for this',
      html: `
<ul><li><b>Comments:</b> right on the spot, with @name. Close them when they're done. A comment without a question ("Hm.") helps nobody.</li><li><b>Library:</b> a file whose components others may use. Changes only arrive when they're <b>published</b>, and the others may accept them later.</li><li><b>Versions:</b> Figma saves by itself. Give important states a name: "Before the test with Marek, 12 March". Then you find the way back. The free plan looks back 30 days.</li><li><b>Branches:</b> for larger changes. Only on the Organization and Enterprise plans. On the smaller ones, a page "Try-out" or a copy of the file does the job. (Checked in December 2026.)</li></ul>
`
    },
    {
      heading: 'Good habits',
      html: `
<ol><li><b>One page per state:</b> "Ready for development" is only what's really ready.</li><li><b>A cover</b> with a name, status, who's responsible, and a link to the task.</li><li><b>Written down on the design:</b> why it was decided like that. Half a sentence next to the frame.</li><li><b>No work in private:</b> show early. Whoever watches the pointers of others sees that nobody's first draft is beautiful.</li><li><b>If you go on holiday,</b> somebody else must be able to open the file and find everything.</li></ol>
`
    },
    {
      heading: 'Comments that help',
      html: `
<div class="tbl"><table><tr><th>Not like this</th><th>But like this</th></tr><tr><td>"Doesn't look good."</td><td>"The price is hard to find. Did you try it on the right?"</td></tr><tr><td>"???"</td><td>"Is that for children under 4 too?"</td></tr><tr><td>"I'd make it blue."</td><td>"Contrast here is 3.2. Is that on purpose?"</td></tr></table></div>
<p>Observation, consequence, question. More about that in Chapter 33.</p>
`,
      tip: 'Give a version a name before every important meeting. The sentence "Can we go back to the one from Tuesday?" always comes.'
    }
  ],
  exercises: [
    {
      id: 'together-1',
      title: 'The way of a change into the product',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['A comment names the problem', 'Try it out on a branch or a copy', 'Somebody else checks it', 'Publish it in the library, with a sentence about it', 'The other files accept the update', 'The code changes along']
    },
    {
      id: 'together-2',
      title: '"Which file is the current one?"',
      instructions: `<p>In the folder: "Booking", "Booking new", "Booking new 2 FINAL", "Booking Mai". What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"FINAL 3", and this time for real', why: 'Until Thursday.' },
      { text: 'One file, named versions in it, a page "Ready", and the rest into the archive', why: 'One truth.' },
      { text: 'Everybody keeps their own copy', why: 'Four truths.' }
    ],
      answer: 1
    },
    {
      id: 'together-3',
      title: 'Comment, version, branch or library?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Comment', 'Version', 'Library', 'Branch'],
      items: [
      { text: '"Is this price per person?"', bucket: 'Comment', why: 'A question on the spot.' },
      { text: 'Remember the state before the board meeting', bucket: 'Version', why: 'With a name.' },
      { text: 'The same button in five files', bucket: 'Library', why: 'Shared parts.' },
      { text: 'Rebuild all the forms without disturbing anybody', bucket: 'Branch', why: 'Large and separate.' },
      { text: '"Theo, how does it behave with 100 rows?"', bucket: 'Comment', why: 'With @name.' },
      { text: 'The new icon should reach every team', bucket: 'Library', why: 'Publish.' }
    ]
    },
    {
      id: 'together-4',
      title: 'Write the note for the update',
      instructions: `<p>Noor publishes version 3.4 of the library. Write the message that five teams will read.</p>`,
      kind: 'doc',
      title: 'Library update 3.4', facts: '<b>Changed:</b> button corners 10 instead of 4, focus frame corners 14. <b>Reason:</b> fits the new cards, wish from Mai. <b>Not changed:</b> size, colours, names. <b>To do:</b> accept the update in Figma. In the code, the value <code>radius-button</code> is changed from version 3.4 of the package on. <b>Questions:</b> Noor, channel #design-system.',
parts: [
  { id: 'what', label: 'What changes?', hint: 'One sentence with both values.', rows: 2, need: [[['10'], 'the new value'], [['4'], 'the old value'], [['button'], 'which part']] },
  { id: 'why', label: 'Why, and what stays the same?', hint: 'So that nobody\'s frightened.', rows: 3, need: [[['card'], 'the reason'], [['size', 'colour', 'color', 'names'], 'what stays the same']] },
  { id: 'todo', label: 'What do the teams have to do?', hint: 'In Figma and in the code.', rows: 3, need: [[['accept', 'update'], 'in Figma'], [['radius-button', 'package', 'code'], 'in the code'], [['Noor', '#design-system'], 'whom to ask']] }
],
check: ['Somebody who has 20 seconds knows whether it affects them.'],
      solution: `what: Button corners are now 10 instead of 4, and the focus frame has 14.
why: That fits the new cards. Size, colours and names stay the same.
todo: In Figma, please accept the update. In the code, take version 3.4 of the package, where radius-button has changed. Questions to Noor in #design-system.`
    }
  ],
  quiz: [
    { q: 'When do changes to a library reach the other files?', options: ['At once, whether they want it or not', 'When they\'re published and accepted there', 'At midnight'], answer: 1, explain: 'So nobody\'s surprised in the middle of their work.' },
    { q: 'What\'s a branch good for?', options: ['Trying out a large change without disturbing the others', 'Sorting layers', 'Giving customers a version in which they can move everything about as they like'], answer: 0, explain: 'Later, it\'s merged or thrown away.' },
    { q: 'Which comment helps the most?', options: ['"Hm, I\'m not sure, somehow I liked the one from last week a little better."', '"???"', '"The contrast here is 3.2. Is that on purpose?"'], answer: 2, explain: 'Observation and question.' }
  ],
  project:
  {
    id: 'together-p',
    title: 'Rules for your file',
    instructions: `<p>Write the rules by which several people could work on your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The pages, and what may be where', placeholder: '...', rows: 4 }, { label: 'When does a version get a name?', placeholder: '...', rows: 4 }, { label: 'Who may publish the library? What does the note say?', placeholder: '...', rows: 4 }, { label: 'Two examples of good comments', placeholder: '...', rows: 4 }, { label: 'What does somebody who\'s new have to read first?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody new would know after two minutes where the current state is'],
    model: `<p><b>Pages:</b> Cover, Ready, In progress, Try-outs, Components, Archive.</p>
<p><b>Named versions:</b> before every test and before every meeting with the housing association.</p>
<p><b>Publishing:</b> Jo, with "What, why, what to do".</p>
<p><b>Comments:</b> "On an iPhone SE, 'Done' slides below the edge. Do we need the picture?" and "Alex, is 'missed' too harsh?"</p>
<p><b>New people:</b> the cover.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
