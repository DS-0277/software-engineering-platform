window.LESSONS.push({
  id: 'diagram-tools',
  title: 'Choosing diagram tools',
  summary: 'Drawing tools, or diagrams as text.',
  sections: [
    {
      heading: 'Three kinds',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Examples</th><th>Good for</th></tr><tr><td>Free drawing</td><td>Whiteboard, Excalidraw, Miro, FigJam</td><td>Thinking together</td></tr><tr><td>Drawing with signs</td><td>diagrams.net (draw.io), Lucidchart, Visio</td><td>Clean diagrams that people keep</td></tr><tr><td>Diagrams as text</td><td>Mermaid, PlantUML, Structurizr</td><td>Diagrams that change together with the code</td></tr></table></div>
<p>For all three: a diagram that nobody updates starts to lie. Better <b>three that are right</b> than thirty from last year.</p>
`
    },
    {
      heading: 'Which drawing for which question?',
      html: `
<ul><li>"How do people get to their goal?" <b>User flow</b></li><li>"Who does what?" <b>Process with lanes</b></li><li>"What do our words mean?" <b>Domain model</b></li><li>"What can become of it?" <b>States</b></li><li>"Who talks to whom?" <b>Sequence</b></li><li>"What parts is the system made of?" <b>Architecture</b>, that comes in Chapter 10</li></ul>
<p>Always begin with the question. If you have none, you need no diagram.</p>
<p>AI assistants write Mermaid quite well from a description. Check the lines one by one: they like to add a step that nobody has mentioned.</p>
`,
      tip: 'Write above each diagram the question that it answers. If you can\'t think of one, delete it.'
    }
  ],
  exercises: [
    {
      id: 'diagram-tools-1',
      title: 'Which drawing answers it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['States', 'Sequence', 'Process with lanes', 'Domain model'],
      items: [
      { text: 'Can a cancelled booking be paid again?', bucket: 'States', why: 'What can become of it.' },
      { text: 'Does the phone wait for the email?', bucket: 'Sequence', why: 'Who talks to whom, and when.' },
      { text: 'Where does the photo lie between Friday and Monday?', bucket: 'Process with lanes', why: 'Who has it.' },
      { text: 'Does a photo belong to the plant or to the customer?', bucket: 'Domain model', why: 'Things and their links.' },
      { text: 'What happens after 15 minutes without payment?', bucket: 'States', why: 'An event in time.' },
      { text: 'Is a "slot" the same as a "booking"?', bucket: 'Domain model', why: 'Words.' }
    ]
    },
    {
      id: 'diagram-tools-2',
      title: 'Thirty diagrams',
      instructions: `<p>In the folder "architecture" lie 30 diagrams, the newest from 2023. A new colleague asks which ones are right. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"All of them, more or less."', why: 'That\'s exactly how new people learn wrong things.' },
      { text: 'Update all 30', why: 'Two weeks of work, and in a year the same again.' },
      { text: 'Choose the four that somebody really needs, bring them up to date, put them beside the code, and delete the rest', why: 'Few and right beats many and old.' },
      { text: 'Add a new folder "architecture-new"', why: 'Now there are two folders to wonder about.' }
    ],
      answer: 2,
      explain: 'Every diagram that you keep is a promise that it\'s right.'
    }
  ],
  quiz: [
    { q: 'What\'s the best tool for thinking together?', options: ['A large program with all signs', 'A whiteboard, or something that feels like one', 'A spreadsheet'], answer: 1, explain: 'What you want to keep, you write down properly afterwards.' },
    { q: 'Why are old diagrams dangerous?', options: ['They need space', 'They look bad', 'People believe them'], answer: 2, explain: 'Better none than a wrong one.' },
    { q: 'What comes first with every diagram?', options: ['The question that it\'s to answer', 'The tool', 'The colour'], answer: 0, explain: 'No question, no diagram.' }
  ],
  project:
  {
    id: 'diagram-tools-p',
    title: 'Your stack sheet: diagrams',
    instructions: `<p>Fill in the line "Analysis: diagrams", and choose the ones you keep.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do we draw with in talks, and what do we keep with? Because ...', placeholder: '...', rows: 4 }, { label: '2. Which three diagrams do we keep for Plant Clinic? Which question does each answer?', placeholder: '...', rows: 4 }, { label: '3. When are they checked?', placeholder: '...', rows: 4 }],
    checklist: ['At most four diagrams to keep', 'Each has a question above it', 'There\'s a moment at which they\'re updated'],
    model: `<p><b>Talks:</b> whiteboard. <b>Keeping:</b> Mermaid, beside the code. Because it changes in the same change as the code. We give up nice looks and free placing.</p>
<p><b>We keep:</b> states of a booking ("What can become of it?"), payment as a sequence ("Who waits for whom?"), the domain model ("What do our words mean?").</p>
<p><b>Checked:</b> whoever changes the rule changes the diagram. The reviewer asks for it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
