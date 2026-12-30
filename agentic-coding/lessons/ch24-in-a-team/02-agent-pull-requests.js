window.LESSONS.push({
  id: 'agent-pull-requests',
  title: 'Pull requests from agents',
  summary: 'Descriptions, labels, who reviews.',
  sections: [
    {
      heading: '"Various improvements"',
      html: `
<p>Cleo opens a pull request. 23 files. The description is long and pretty: twelve bullet points, three headings, and at the bottom, "improves maintainability". After reading it for ten minutes, Bo still doesn't know what it's <b>for</b> and whether anybody's tried it out.</p>
<p>Agents write descriptions of <b>what</b> has changed. The diff says that too. A reviewer needs what's not in the diff:</p>
<ol><li><b>Why?</b> One sentence, with a link to the ticket</li><li><b>What should I look at closely?</b> "Line 40, the edge at 18:00"</li><li><b>How do I know that it works?</b> What was run, what was seen, a picture</li><li><b>What isn't in it, and what am I unsure about?</b></li><li><b>Who stands behind it?</b> A person who has read it</li></ol>
`
    },
    {
      heading: 'Whose pull request is it?',
      html: `
<p>The person who <b>sends</b> it. Not the agent. The simplest team rule in the world: <b>"You only send what you've read yourself and can explain."</b> Whoever gives Bo a diff that they haven't read has moved their work to Bo.</p>
<p>Labels such as "made with an agent" can help, for example if you want to measure something later. But they're not an excuse, and not a stigma. The same bar applies to everything.</p>
`
    }
  ],
  exercises: [
    {
      id: 'agent-pull-requests-1',
      title: 'The description that helps',
      instructions: `<p>The change: closing time also applies to changing an order, not only to a new one. Write the description for Bo.</p>`,
      kind: 'doc',
      title: 'Pull request #61',
facts: '<b>What you know</b><ul><li>Ticket #58: Abel had 43 instead of 40 loaves, because people raised their quantity on Friday evening</li><li>Changed: <code>src/orders.js</code> (now asks <code>closing.js</code>), 2 tests</li><li><code>npm run check</code> is green. Tried out by hand: Friday 18:01, message appears</li><li>Lowering a quantity after closing time also isn\'t possible now. You aren\'t sure whether Mara wants that</li><li>Written by an agent, read by you, line by line</li></ul>',
parts: [
  { id: 'title', label: 'Title', rows: 1, need: [[['order'], 'What it\'s about'], [{ max: 14 }, 'At most 14 words'], [{ not: ['various', 'improve', 'refactor'] }, 'No empty words']] },
  { id: 'why', label: 'Why', rows: 2, need: [[['58', 'abel', '43'], 'The reason'], [{ max: 45 }, 'At most 45 words']] },
  { id: 'proof', label: 'How do I know that it works?', rows: 2, need: [[['check', 'test'], 'What ran'], [['by hand', 'tried', '18:01', 'saw'], 'What a person has seen']] },
  { id: 'look', label: 'Please look closely at', rows: 2, need: [[['lower', 'less', 'mara', 'reduc'], 'The open question'], [['?'], 'Asked as a question']] },
  { id: 'who', label: 'Who stands behind it', rows: 1, need: [[['read', 'line by line'], 'Read by a person']] }],
      solution: `title: Closing time now also applies to changes of an order
why: Ticket #58: Abel had to bake 43 loaves instead of 40, because people raised their quantity after 18:00.
proof: npm run check is green, with two new tests. Tried by hand at Friday 18:01: the message appears.
look: Lowering a quantity isn't possible after closing time now, either. Does Mara want that?
who: Written with an agent, read by me line by line.`
    }
  ],
  quiz: [
    { q: 'What does a good description contain that\'s not in the diff?', options: ['A list of all the changed files, with the number of lines for each', 'The why, the proof, and the place that needs a closer look', 'The name of the model'], answer: 1, explain: 'The reviewer can see the what for themself.' },
    { q: 'Who\'s responsible for a pull request that an agent has written?', options: ['The agent', 'The reviewer who approves it', 'The person who sends it'], answer: 2, explain: 'Only send what you\'ve read and can explain.' },
    { q: 'What\'s "made with an agent" good for as a label?', options: ['For measuring later, not as an excuse', 'So that it\'s reviewed less strictly', 'So that nobody has to read it'], answer: 0, explain: 'The same bar for everything.' }
  ],
  project:
  {
    id: 'agent-pull-requests-p',
    title: 'Your template',
    instructions: `<p>Write a template for your repository. It holds for people and agents.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which four or five questions does it ask?', placeholder: '...', rows: 4 }, { label: '2. How big may a pull request be?', placeholder: '...', rows: 4 }, { label: '3. When does it need two people?', placeholder: '...', rows: 4 }, { label: '4. What does your agent get told so that it uses it?', placeholder: '...', rows: 4 }, { label: '5. Try it out with a real one: what did the reviewer say?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on half a screen', 'There\'s a line for "what I\'m unsure about"'],
    model: `<p><b>Questions:</b> Why? Look closely at? How do I know? What isn't in it?</p>
<p><b>Size:</b> about 300 lines. Above that, a reason.</p>
<p><b>Two people:</b> sign-in, money, data of members.</p>
<p><b>Agent:</b> "For pull requests, use the template. No summary of the diff."</p>
<p><b>Reviewer:</b> "The first one where I knew where to begin."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
