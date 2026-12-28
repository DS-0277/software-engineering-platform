window.LESSONS.push({
  id: 'design-api-tools',
  title: 'Choosing design and API tools',
  summary: 'OpenAPI, model and diagram tools.',
  sections: [
    {
      heading: 'Which tools does the design phase need?',
      html: `
<p>Less than you'd think. Three groups:</p>
<div class="tbl"><table><tr><th>Group</th><th>What for</th><th>Examples</th></tr><tr><td><b>Diagrams</b></td><td>Show the shape</td><td>Mermaid, draw.io, Structurizr, Miro, a photo of the whiteboard</td></tr><tr><td><b>API contract</b></td><td>Write it, look at it, try it</td><td>OpenAPI file with an editor, Postman, Bruno, Swagger UI, Redoc</td></tr><tr><td><b>Data model</b></td><td>Draw tables, or read them from a database</td><td>dbdiagram, DBeaver, the SQL file itself</td></tr></table></div>
<p>For APIs that aren't questions and answers but <b>events</b>, there's AsyncAPI. For GraphQL and gRPC, the contract is built in: the schema file (Lesson 12.4).</p>
`
    },
    {
      heading: 'The most important question: where does the drawing live?',
      html: `
<p>A drawing in a chat is gone after a week. A drawing in a tool that only Theo has gets old, because only Theo can change it.</p>
<p><b>Diagrams as text</b> live in the same folder as the code. They're changed in the same pull request, and you can see what has changed. That's why Little Oak uses Mermaid for everything that should stay true, and the whiteboard for everything that's only needed today.</p>
`
    },
    {
      heading: 'Trying out an API',
      html: `
<p>As soon as the contract is there, you want to send requests: "What comes back if the time is taken?" Postman is the best-known tool for that. Bruno keeps its collections as text files beside the code. And <code>curl</code> is on nearly every computer already. Look at two things: do the collections live <b>with the code</b>, and do <b>secret keys</b> end up in somebody else's cloud?</p>
`,
      tip: 'At most one tool per group. Every further one is a place where an old truth can hide.'
    }
  ],
  exercises: [
    {
      id: 'design-api-tools-1',
      title: 'Which tool?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Mermaid', 'OpenAPI file', 'Whiteboard'],
      items: [
      { text: 'The parts of the system, for the README', bucket: 'Mermaid', why: 'Text beside the code.' },
      { text: 'What can the phone app ask for?', bucket: 'OpenAPI file', why: 'The contract.' },
      { text: 'Ten minutes: "How could that work?"', bucket: 'Whiteboard', why: 'Gone afterwards, and that\'s fine.' },
      { text: 'Which errors can occur when booking?', bucket: 'OpenAPI file', why: 'It\'s in the contract.' },
      { text: 'The states of a booking, to be kept', bucket: 'Mermaid', why: 'Changes together with the code.' },
      { text: 'Two people don\'t mean the same thing', bucket: 'Whiteboard', why: 'Draw, talk, wipe it off.' }
    ]
    },
    {
      id: 'design-api-tools-2',
      title: 'The most beautiful diagram',
      instructions: `<p>For two days, Jonas has drawn a wonderful overview in a program that only he has. What would you change?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, it\'s beautiful.', why: 'In March it will be wrong, and nobody but Jonas can change it.' },
      { text: 'Never draw anything again.', why: 'Drawings help. This one only has a poor home.' },
      { text: '"Super clear. Could we put it into the project as text or as a draw.io file, so that everybody can change it?"', why: 'Keep the content, give it a better home.' },
      { text: 'Print it and hang it up.', why: 'Then it\'s old <b>and</b> on the wall.' }
    ],
      answer: 2,
      explain: 'A drawing is worth as much as the last person who could correct it.'
    }
  ],
  quiz: [
    { q: 'What is the advantage of diagrams as text?', options: ['They look better', 'They\'re beside the code and are changed together with it', 'They\'re shorter'], answer: 1, explain: 'And you can see what has changed.' },
    { q: 'When is a whiteboard the best tool?', options: ['When you\'re looking for an idea together', 'For the documentation', 'For the API contract'], answer: 0, explain: 'What should stay true needs another home.' },
    { q: 'What do you look at when choosing a tool for trying out APIs?', options: ['The logo', 'How many buttons it has', 'Whether the collections can be kept with the code, and where secret keys end up'], answer: 2, explain: 'Both decide whether it\'s still a good choice in a year.' }
  ],
  project:
  {
    id: 'design-api-tools-p',
    title: 'Your design toolbox',
    instructions: `<p>Choose tools for the design phase of a small team.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For the first idea', placeholder: '...', rows: 4 }, { label: '2. For the drawings that stay', placeholder: '...', rows: 4 }, { label: '3. For the API contract, and for trying it out', placeholder: '...', rows: 4 }, { label: '4. For the data model', placeholder: '...', rows: 4 }, { label: '5. Where does everything live, and who may change it?', placeholder: '...', rows: 4 }],
    checklist: ['At most one tool per group', 'Everybody can change it', 'No secret keys in somebody else\'s cloud'],
    model: `<p><b>Idea:</b> whiteboard, a photo in the ticket if needed.</p>
<p><b>Stays:</b> Mermaid in the folder <code>docs</code>.</p>
<p><b>Contract:</b> one OpenAPI file in the project. We try it out with Bruno, the requests are beside it.</p>
<p><b>Data model:</b> the SQL files are the truth. A picture is made from them with DBeaver when somebody needs one.</p>
<p><b>Lives:</b> all in the same project as the code. Everybody may change it, by pull request.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
