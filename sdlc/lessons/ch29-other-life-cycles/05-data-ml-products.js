window.LESSONS.push({
  id: 'data-ml-products',
  title: 'Data and machine learning products',
  summary: 'Experiments, versions of data, and models that quietly get worse.',
  sections: [
    {
      heading: 'The plant recogniser',
      html: `
<p>Lena's wish for the second year: "Couldn't the computer see for itself that this is too much water? Then I'd only have to look at the difficult ones." 15,000 photos with her answers are there by now.</p>
<p>In normal software, a person writes the rule. Here, the machine <i>learns</i> it from examples. That turns a few things upside down:</p>
<ul><li><b>Nobody knows beforehand whether it'll work.</b> So the first phase is an experiment with a time limit, and an answer may be "no"</li><li><b>Three things have versions</b>, not one: the code, the <b>data</b> and the <b>model</b>. If one of them is missing, you can't repeat anything</li><li><b>It's never "right"</b>, only right often enough. How often is enough? A question for Lena, not for a developer</li><li><b>It ages.</b> The code doesn't change, the world does</li></ul>
`
    },
    {
      heading: 'What a team needs',
      html: `
<p>Phase | What comes in addition <b>Analysis</b> | "Better than what?" First measure the simple solution. Perhaps a rule with two lines is enough <b>Design</b> | What happens if it's wrong? Who sees it, who can correct it? <b>Implementation</b> | Collect data, check them, label them. Often more than half of the work <b>Testing</b> | Data that the model has <b>never seen</b>. And measured by group: dark photos, rare plants <b>Deployment</b> | In the shadow first: it answers, but only you see it. Then as a suggestion to Lena <b>Maintenance</b> | Look for <b>drift</b>: are the photos still like those from the training? Train again with a plan</p>
<p><b>The stack:</b> Python nearly everywhere (PyTorch, scikit-learn), something for experiments (MLflow, Weights & Biases), something for versions of data (DVC). And more and more often: don't train your own at all, use a ready-made model and measure it well. How to build models is taught in the course Data Science, and later in Machine Learning.</p>
`,
      tip: 'Put 200 examples in the safe on the first day, answered by Lena, and <i>never</i> train with them. That\'s your golden set. Without it, you\'ll be measuring how well the model knows its homework by heart.'
    }
  ],
  exercises: [
    {
      id: 'data-ml-products-1',
      title: 'Which of the three has changed?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The data', 'The model', 'The code'],
      items: [
      { text: 'Customers send more photos from balconies in summer', bucket: 'The data', why: 'The world has moved' },
      { text: 'Trained again with 3,000 more photos', bucket: 'The model', why: 'New version, measure it again' },
      { text: 'Photos are now shrunk before they\'re recognised', bucket: 'The code', why: 'Even that can change the result!' },
      { text: 'Lena now calls "too much water" "root rot"', bucket: 'The data', why: 'The same thing, a new word. The model doesn\'t know that' },
      { text: 'Exchanged for one from another company', bucket: 'The model', why: 'The same 200 photos, please' }
    ]
    },
    {
      id: 'data-ml-products-2',
      title: 'The new model is better: 91% instead of 88%',
      instructions: `<p>But with dark photos, it's only right in 60% of cases. It used to be 80%.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Hold it back, collect more dark photos, or send dark ones straight to Lena', why: 'An average can hide a group.' },
      { text: 'Don\'t show the 60% to anybody', why: 'Hana will hear about it on the telephone.' },
      { text: 'Forbid dark photos', why: 'Then you\'re forbidding winter.' },
      { text: 'Out with it, the total counts', why: 'Whoever has a dark flat gets bad advice from now on.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which three things have versions in a machine learning product?', options: ['Code, data and model', 'Front, back and side', 'Red, green and blue'], answer: 0, explain: 'If one is missing, you can\'t repeat a result.' },
    { q: 'What\'s drift?', options: ['The model has been moved', 'The real data become different from the training data, and the model gets worse without anybody changing anything', 'A fault in the code'], answer: 1, explain: 'That\'s why you go on measuring after the release.' },
    { q: 'What do you measure with?', options: ['With the training data', 'With the prettiest photos', 'With data that the model has never seen'], answer: 2, explain: 'Otherwise you\'re testing whether it\'s learned its homework by heart.' }
  ],
  project:
  {
    id: 'data-ml-products-p',
    title: 'Is it worth learning?',
    instructions: `<p>Think of a task in your surroundings that a model could take over.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The task. How\'s it solved today, how well?', placeholder: '...', rows: 4 }, { label: '2. The simplest solution without learning?', placeholder: '...', rows: 4 }, { label: '3. Which examples would you need, how many, who labels them?', placeholder: '...', rows: 4 }, { label: '4. What happens if it\'s wrong? How often may that be?', placeholder: '...', rows: 4 }, { label: '5. How do you notice after half a year that it\'s got worse?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve thought of the simple solution first', '"How good is good enough?" was answered by somebody who knows the subject', 'There\'s a group for which I measure separately'],
    model: `<p><b>Task:</b> recognise from a photo which tool is being returned. Today: Tom looks. 100%.</p>
<p><b>Simple:</b> a sticker with a number.</p>
<p><b>Examples:</b> 140 tools, 20 photos each. Who? Nobody.</p>
<p><b>Wrong:</b> a missing drill bit isn't noticed.</p>
<p><b>After half a year:</b> new tools, it doesn't know them.</p>
<p><b>Answer:</b> stickers. $12.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
