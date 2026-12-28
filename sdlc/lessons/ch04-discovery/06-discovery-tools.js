window.LESSONS.push({
  id: 'discovery-tools',
  title: 'Choosing discovery tools',
  summary: 'Research, survey and prototype tools.',
  sections: [
    {
      heading: 'Three small jobs',
      html: `
<p>In discovery you need tools for three things:</p>
<div class="tbl"><table><tr><th>Job</th><th>What it has to do</th><th>Examples</th></tr><tr><td>Collect</td><td>Notes, recordings, quotes, in one place</td><td>A shared document, Notion, Dovetail</td></tr><tr><td>Ask many</td><td>Short surveys</td><td>Google Forms, Microsoft Forms, Typeform</td></tr><tr><td>Try out</td><td>Drawn screens that you can click</td><td>Paper, Figma, Penpot, Balsamiq</td></tr></table></div>
<p>The names change quickly. The jobs don't. The first tool is nearly always one that you have already: paper and a shared document.</p>
`
    },
    {
      heading: 'Tools don\'t ask questions',
      html: `
<p>It's tempting to begin with setting up a tool: folders, labels, templates. After a week it looks wonderful, and nobody has talked to a customer yet.</p>
<p>A rule of thumb for this phase: <b>more hours with people than with tools.</b></p>
<p>Today many tools write down talks by themselves and summarise them with AI. That saves time, and it has two traps. The summary leaves out the pause and the sigh. And the recording of a person goes to another company: ask that person first, and check what your agreements allow (Chapter 7).</p>
`,
      tip: 'Before you pay for a research tool, do five talks with a simple document. Then you know what you\'re missing.'
    }
  ],
  exercises: [
    {
      id: 'discovery-tools-1',
      title: 'The new research tool',
      instructions: `<p>Somebody suggests a tool for $90 a month that collects all talks, sorts them and summarises them. Your team has done four talks so far. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Buy it. Good tools make good research.', why: 'Good questions make good research.' },
      { text: 'Do ten more talks first, with a shared document, and note what annoys you about it. Then decide.', why: 'Then the need decides, not the advertisement.' },
      { text: 'Forbid all tools.', why: 'That\'s not what it\'s about.' },
      { text: 'Let the tool do the talks.', why: 'It can\'t ask "And then?" at the right moment.' }
    ],
      answer: 1,
      explain: 'Four talks fit into a document. Tools pay off when the amount becomes a problem.'
    }
  ],
  quiz: [
    { q: 'What comes first in discovery?', options: ['Setting up the tools', 'Talking to people', 'Buying a licence'], answer: 1, explain: 'More hours with people than with tools.' },
    { q: 'Why did paper fall out in the lab?', options: ['It\'s old-fashioned', 'Two customers had to try it from far away', 'It\'s too expensive'], answer: 1, explain: 'For everybody else, paper would have been excellent.' },
    { q: 'What must you think of when a tool records and summarises talks?', options: ['The person must agree, and the recording goes to another company', 'The colour of the notes', 'Nothing, it\'s all automatic'], answer: 0, explain: 'And the summary leaves out the sigh.' }
  ],
  project:
  {
    id: 'discovery-tools-p',
    title: 'Your stack sheet: the first line',
    instructions: `<p>Fill in the line "Analysis: discovery" on your stack sheet.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do we collect with? Because ..., we give up ...', placeholder: '...', rows: 4 }, { label: '2. How do we ask many people, if we have to?', placeholder: '...', rows: 4 }, { label: '3. What do we draw with?', placeholder: '...', rows: 4 }, { label: '4. What happens with recordings and names?', placeholder: '...', rows: 4 }],
    checklist: ['Every line has a reason and a price', 'I\'d be able to begin tomorrow', 'Private data has been thought of'],
    model: `<p><b>Collecting:</b> a shared document, because we have it already. We give up searching by topic.</p>
<p><b>Asking many:</b> a form that we have in our office package. We give up nice looks.</p>
<p><b>Drawing:</b> paper for our own ideas, Figma for tests with customers, because two of them live far away. We give up a little speed.</p>
<p><b>Recordings:</b> none. Notes without names, deleted after the brief is agreed.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
