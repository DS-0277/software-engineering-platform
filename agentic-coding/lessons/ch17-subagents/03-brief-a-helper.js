window.LESSONS.push({
  id: 'brief-a-helper',
  title: 'Briefing a helper',
  summary: 'What it needs to know and what it should send back.',
  sections: [
    {
      heading: 'A brief within a brief',
      html: `
<p>Normally, the main agent writes the helper's brief. It often gets too short: "Look at the emails." So say what matters to you:</p>
<ul><li><b>The question,</b> not the topic. "Where do we send emails to customers, and what triggers them?"</li><li><b>What we already know.</b> "The confirmation is in confirm.js. I'm looking for the others"</li><li><b>Where to look, and where not to.</b> "Only src. Not in node_modules or old/"</li><li><b>What you don't want.</b> "Don't change anything"</li><li><b>The form of the answer.</b> "A list: file, line, trigger. At most ten lines. If you don't find anything, say so"</li></ul>
<p>The last one is the most important. What comes back lies on the main desk. An unasked-for essay of two pages has missed the point of the exercise.</p>
`,
      tip: 'Ask for <b>evidence</b> in the report: file and line. Then the main agent can look for itself instead of having to believe it.'
    }
  ],
  exercises: [
    {
      id: 'brief-a-helper-1',
      title: 'A brief for a searcher',
      instructions: `<p>Before Market Day gets text messages in addition to emails, you want to know where messages are sent today. Write the brief for a helper.</p>`,
      kind: 'doc',
      title: 'Brief for the helper',
facts: '<b>What you know</b><ul><li>The confirmation for customers is in <code>src/mail/confirm.js</code></li><li>There must be at least two more: Abel gets a list, and somebody gets a mail when an order is cancelled</li><li>The folder <code>old/</code> isn\'t used any more</li><li>Nothing is to be changed now</li></ul>',
parts: [
  { id: 'q', label: 'The question', rows: 2, need: [[['where', 'which'], 'A question, not a topic'], [['message', 'email', 'mail'], 'What it\'s about']] },
  { id: 'know', label: 'What we already know, and where to look', rows: 2, need: [[['confirm.js'], 'What\'s already known'], [['old'], 'Where not to look']] },
  { id: 'dont', label: 'What not to do', rows: 1, need: [[['change', 'read only', 'only read'], 'No changes']] },
  { id: 'back', label: 'The report', rows: 3, need: [[['line'], 'With evidence: file and line'], [{ number: true }, 'A length, as a number'], [['if you', 'nothing', 'not found', 'unsure'], 'What if it doesn\'t find anything?']] }],
      solution: `q: Where do we send messages to customers or stallholders, and what triggers each of them?
know: The confirmation in src/mail/confirm.js is known. There should be at least two more, one for the stall's list and one for cancelled orders. Look in src, not in old/.
dont: Don't change anything, only read.
back: A list with file, line and trigger, at most 10 lines. If you're unsure about one, say so. If you find nothing, say that as well.`
    }
  ],
  quiz: [
    { q: 'What\'s the most important part of a helper\'s brief?', options: ['A friendly greeting', 'What the report should look like', 'The name of the helper'], answer: 1, explain: 'The report is all that\'s left of its work.' },
    { q: 'Why should the report contain file and line?', options: ['So that the main agent can check it itself', 'So that it\'s long enough to be taken seriously by the main agent', 'For the statistics'], answer: 0, explain: 'Evidence instead of belief.' },
    { q: 'The helper doesn\'t find anything. What should it do?', options: ['Invent something suitable', 'Keep on searching forever', 'Say so clearly'], answer: 2, explain: '"Nothing found, looked in src" is a good answer, too.' }
  ],
  project:
  {
    id: 'brief-a-helper-p',
    title: 'A brief for your helper',
    instructions: `<p>Write a brief for a question from your project and send off a helper.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The question', placeholder: '...', rows: 4 }, { label: '2. What\'s already known, and where not to look', placeholder: '...', rows: 4 }, { label: '3. The report: form, length, evidence', placeholder: '...', rows: 4 }, { label: '4. What came back?', placeholder: '...', rows: 4 }, { label: '5. What would you add next time?', placeholder: '...', rows: 4 }],
    checklist: ['The report fits on the screen', 'I\'ve checked one of the places in it'],
    model: `<p><b>Question:</b> "Where are dates turned into text, and in which format?"</p>
<p><b>Known:</b> format.js. Not in node_modules.</p>
<p><b>Report:</b> file, line, example of the output. At most eight lines.</p>
<p><b>Came back:</b> five places, three different formats! That explains a lot.</p>
<p><b>Next time:</b> "...and which one is the most frequent".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
