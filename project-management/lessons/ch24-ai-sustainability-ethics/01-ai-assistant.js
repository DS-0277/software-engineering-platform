window.LESSONS.push({
  id: 'ai-assistant',
  title: 'Working with an AI assistant',
  summary: 'Drafts, summaries and first risk lists.',
  sections: [
    {
      heading: 'What it\'s good for',
      html: `
<p>An AI assistant that works with language can take a lot of writing and sorting off your hands. It's good at:</p>
<ul><li><b>First drafts:</b> charter, invitation, status report. Improving something is easier than beginning.</li><li><b>Summaries:</b> two pages of notes into five lines.</li><li><b>Many ideas quickly:</b> 30 risks, 20 questions for an interview. Then you throw away 20.</li><li><b>Rewriting:</b> the same message for Rosa, for Tom, for the neighbours.</li><li><b>Playing the opposite side:</b> "What would a sceptical sponsor ask about this plan?"</li></ul>
<p>It's not good at: knowing what's happening in <i>your</i> project, judging how Lee is feeling today, and being responsible. That remains with you.</p>
`
    },
    {
      heading: 'A good request',
      html: `
<p>"Write me a risk list" brings you something that would fit any project in the world. The more it knows, the better it gets:</p>
<ol><li><b>Task:</b> what do you want, exactly?</li><li><b>Context:</b> what is it about? Facts, numbers, dates.</li><li><b>For whom:</b> who reads it, and what should they do afterwards?</li><li><b>Form:</b> length, table or text, language.</li><li><b>What not:</b> "Don't invent any numbers. If something's missing, ask."</li></ol>
<p>And then: <b>talk to it.</b> The first answer's a draft. "Shorter. Without the first paragraph. Risk 3 doesn't fit, we aren't building in winter."</p>
`
    },
    {
      heading: 'What you mustn\'t put in',
      html: `
<p>Before you copy anything in: is it about <b>people</b> (health, reviews, applications)? About <b>secrets</b> (prices of a supplier, contracts)? Then only with a tool that your company has approved for it, and with names removed. What the rules are at your place, find out <i>beforehand</i>.</p>
`,
      tip: 'Let it ask you: "Before you write, ask me the five questions whose answers would help you most." The questions alone are often worth it.'
    }
  ],
  exercises: [
    {
      id: 'ai-assistant-1',
      title: 'Good to hand over, or better not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A good help', 'Better yourself'],
      items: [
      { text: 'Shorten a report to five lines', bucket: 'A good help', why: '' },
      { text: '30 ideas about what could go wrong at an outdoor party', bucket: 'A good help', why: '' },
      { text: 'Rewrite a technical text for customers', bucket: 'A good help', why: '' },
      { text: 'Tell Lee that his contract won\'t be renewed', bucket: 'Better yourself', why: '' },
      { text: 'Decide which supplier gets the order', bucket: 'Better yourself', why: '' },
      { text: 'Promise a date', bucket: 'Better yourself', why: '' }
    ]
    },
    {
      id: 'ai-assistant-2',
      title: 'The risk list',
      instructions: `<p>The assistant gives you a list of 25 risks. Number 4: "Earthquake". Number 9: "Neighbours complain about noise in the evening". What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask for 50.', why: 'And look after which ones?' },
      { text: 'Take all 25, it\'s a complete list.', why: 'It\'s a long list.' },
      { text: 'Cross out what doesn\'t fit, ask Tom and Omar what\'s missing, and choose the seven you\'ll look after.', why: 'The assistant gave you a start. The knowledge about this building site is with Tom.' },
      { text: 'Throw it away because of the earthquake.', why: 'Number 9 was good!' }
    ],
      answer: 2
    },
    {
      id: 'ai-assistant-3',
      title: 'Write a request',
      instructions: `<p>You'd like a first draft of an invitation to the opening. Write a request that gets something useful.</p>`,
      kind: 'doc',
      title: 'Request to the assistant',
facts: '<b>What you know</b><ul><li>Opening of the garden café on 14 May 2027, 15:00, Mill Lane.</li><li>For neighbours who put up with the building noise for ten weeks.</li><li>They should come, and say by 7 May whether they will.</li><li>Rosa likes it short and warm.</li></ul>',
parts: [
  { id: 't', label: 'Task: what do you want?', rows: 1, need: [[['invitation', 'invite'], 'What it is']] },
  { id: 'c', label: 'Context: the facts', rows: 2, need: [[['14 may'], 'When'], [['mill lane', 'café', 'cafe'], 'Where or what'], [['noise', 'building work', 'ten weeks', 'patience'], 'The special thing about it']] },
  { id: 'w', label: 'For whom, and what should they do?', rows: 1, need: [[['neighbour', 'neighbours'], 'For whom'], [['7 may'], 'By when they should answer']] },
  { id: 'f', label: 'Form, and what it should not do', rows: 2, need: [[['short', 'words', 'sentences', 'lines'], 'The length'], [['warm', 'friendly', 'simple', 'personal'], 'The tone'], [['not', 'no', 'don\'t'], 'What it should leave out or not invent']] }
],
      solution: `t: Write an invitation to the opening of our garden café.
c: The opening is on 14 May 2027 at 15:00 in Mill Lane. There were ten weeks of building noise before it.
w: It is for the neighbours. They should come, and answer by 7 May.
f: At most 90 words, warm and simple. Do not invent anything. If you need something else, ask me.`
    }
  ],
  quiz: [
    { q: 'What improves the answer of an AI assistant the most?', options: ['Being polite', 'Context: facts, for whom, what form, what not', 'Capital letters', 'Asking three times'], answer: 1, explain: 'It only knows what you tell it.' },
    { q: 'What\'s a good use in a project?', options: ['Letting it decide on the supplier', 'Having it write a first draft that you then check and change', 'Letting it promise dates to customers', 'Letting it assess employees'], answer: 1, explain: 'Drafts yes, responsibility no.' },
    { q: 'What do you find out before you copy in a contract?', options: ['Whether it\'s too long', 'Whether it\'s allowed: which tool, which data, which rules', 'Whether the assistant knows about law', 'Nothing'], answer: 1, explain: 'Beforehand, not afterwards.' }
  ],
  project:
  {
    id: 'ai-assistant-p',
    title: 'A real request',
    instructions: `<p>Use an AI assistant (one that you're allowed to use) for something from your project, or write the request on paper.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The request with task, context, for whom, form, what not', placeholder: '...', rows: 4 }, { label: '2. What was good about the answer? What was wrong or empty?', placeholder: '...', rows: 4 }, { label: '3. Your second request', placeholder: '...', rows: 4 }, { label: '4. What did you do yourself at the end?', placeholder: '...', rows: 4 }],
    checklist: ['There were no private details in it', 'I improved it at least once', 'I checked every number and name'],
    model: `<p><b>Request:</b> "Write an e-mail to 22 parents. Topic: we're moving the summer party from 12 to 19 June, because the meadow will be under water. Goal: they should answer by Sunday whether they can come. 80 words, friendly, not apologising five times. Don't invent anything."</p>
<p><b>Good:</b> clear, short. <b>Wrong:</b> "As every year" (it's the first party).</p>
<p><b>Second:</b> "Without 'as every year'. And put the new date in the first sentence."</p>
<p><b>Myself:</b> the last line: "Noor's bringing the good potato salad again." It couldn't know that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
