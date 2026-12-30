window.LESSONS.push({
  id: 'model-and-harness',
  title: 'The model and its harness',
  summary: 'What thinks, what has hands, and why the same model behaves differently in two tools.',
  sections: [
    {
      heading: 'Two parts',
      html: `
<p>An agent is put together from two very different things.</p>
<p><b>The model</b> reads text and produces text. That's all it can do. It can't open a file. It can't run a test. It forgets everything between two calls, unless somebody shows it again.</p>
<p><b>The harness</b> is the program around it: Claude Code, Codex, Grok Build and the others. It shows the model your files, carries out what the model asks for, asks you for permission, keeps the conversation, and stops the thing when it runs in circles.</p>
`
    },
    {
      heading: 'What a step looks like inside',
      html: `
<p>The model doesn't "run the tests". It writes a small piece of text that means "please run <code>npm test</code>". The harness sees that, checks whether it's allowed, runs the command, and adds the output to the conversation. Then the model is called again with everything so far.</p>
<p>That's why two things are true at the same time. The model can <b>ask for anything</b>, even for nonsense or something dangerous. And the harness can <b>refuse anything</b>, however convincing the model sounds. Remember this for Chapter 12.</p>
`,
      examples: [
        { caption: 'One step, as the harness sees it', noRun: true, lang: 'text', code: `model    please run:  npm test
harness  allowed? yes, it's on the list
harness  runs it, and gets: 1 of 14 tests failed: closing time
harness  adds that to the conversation and calls the model again
model    please open:  src/closing.js` }
      ]
    },
    {
      heading: 'Your part of the harness',
      html: `
<p>Some of the harness comes from the maker. But a lot of it is <b>yours to build</b>, and that's most of what this course teaches: the file with your project's rules, the checks, the permissions, the small programs that run after every change.</p>
<p>People call this <i>harness engineering</i>. It helps to split it in two:</p>
<ul><li><b>Guides</b> come before the work: instructions, examples, a plan</li><li><b>Sensors</b> come after a step: tests, linters, a second pair of eyes</li></ul>
<p>A guide lowers the chance of a mistake. A sensor notices it when it happens anyway. You need both, because no guide is followed every time.</p>
`,
      tip: 'For how models, tool calls and agent loops work deep inside, there are Chapters 2, 7 and 8 of the <a href="../ai-engineering/index.html">AI Engineering course</a>. You don\'t need them to go on here.'
    }
  ],
  exercises: [
    {
      id: 'model-and-harness-1',
      title: 'Model or harness?',
      instructions: `<p>Who does it?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The model', 'The harness'],
      items: [
      { text: 'Decides that the bug is probably in closing.js', bucket: 'The model', why: 'Weighing up and guessing well is what it\'s for' },
      { text: 'Opens closing.js and puts its text into the conversation', bucket: 'The harness', why: 'The model can only ask for it' },
      { text: 'Asks you before a file is deleted', bucket: 'The harness', why: 'Your last line of defence, so it mustn\'t sit in the model' },
      { text: 'Writes a sentence that explains the change', bucket: 'The model', why: 'Text in, text out' },
      { text: 'Keeps the last forty messages', bucket: 'The harness', why: 'The model itself forgets everything between two calls' },
      { text: 'Stops after a hundred steps', bucket: 'The harness', why: 'Somebody has to count, and the model doesn\'t' }
    ]
    }
  ],
  quiz: [
    { q: 'What can the model do by itself, without a harness?', options: ['Open files', 'Run tests and read their output', 'Read text and produce text'], answer: 2, explain: 'Everything with hands is done by the program around it.' },
    { q: 'Why can a harness prevent something that the model wants to do?', options: ['Because the model only asks, and the harness carries it out or doesn\'t', 'Because it\'s the newer program', 'It can\'t. Once the model has decided on a step, nothing between it and the computer can stop it'], answer: 0, explain: 'Limits belong into the part that acts.' },
    { q: 'Which one is a sensor?', options: ['A rule in the project\'s instructions', 'A test that runs after each change', 'A good example to copy'], answer: 1, explain: 'Sensors look at the result. Guides come before.' }
  ],
  project:
  {
    id: 'model-and-harness-p',
    title: 'Guides and sensors in your surroundings',
    instructions: `<p>Guides and sensors are everywhere, not only in software.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A guide at home or at work: something that helps people do it right beforehand', placeholder: '...', rows: 4 }, { label: '2. A sensor: something that notices when it went wrong', placeholder: '...', rows: 4 }, { label: '3. One place that has only a guide. What happens there?', placeholder: '...', rows: 4 }, { label: '4. One place that has only a sensor. What happens there?', placeholder: '...', rows: 4 }, { label: '5. Which of the two would you add to your own project first?', placeholder: '...', rows: 4 }],
    checklist: ['The guide works before, the sensor after', 'I described a real consequence, not a rule'],
    model: `<p><b>Guide:</b> the sign "Please close the freezer".</p>
<p><b>Sensor:</b> the beep when it's been open for a minute.</p>
<p><b>Only a guide:</b> the sign in the office kitchen. Every second week, there's a puddle.</p>
<p><b>Only a sensor:</b> the smoke alarm above the toaster. It notices everything, but the toast is still black.</p>
<p><b>First:</b> a sensor. One test for the total of the order. I've got plenty of signs already.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
