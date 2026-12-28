window.LESSONS.push({
  id: 'adding-ai',
  title: 'Adding an AI model',
  summary: 'Hosted or self-run, cost, privacy and a plan B.',
  sections: [
    {
      heading: '"Can\'t the AI do that?"',
      html: `
<p>Rosa has seen it on television: you hold your phone in front of a plant, and it says what it is. For the second version, she'd like that: a <b>first guess</b>, before Lena has looked.</p>
<p>An AI model is a service like any other, with three special features:</p>
<ol><li>It's <b>sometimes wrong</b>, and sounds just as sure of itself as when it's right.</li><li>The same question can bring <b>different answers</b>.</li><li>It gets <b>outdated</b>: models are switched off after one or two years, and new ones behave differently.</li></ol>
`
    },
    {
      heading: 'Hosted or run yourself?',
      html: `
<div class="tbl"><table><tr><th></th><th>A large model as a service</th><th>A small one, run yourself</th></tr><tr><td>Examples</td><td>Claude, GPT, Gemini by API</td><td>An open model such as Gemma, Qwen or Llama, or one trained for plants</td></tr><tr><td>Start</td><td>An afternoon</td><td>Weeks</td></tr><tr><td>Costs</td><td>Per use</td><td>A machine with a graphics card, all month</td></tr><tr><td>Data</td><td>Go to somebody else: agreement!</td><td>Stay with you</td></tr><tr><td>Good for</td><td>Nearly everything, at the start</td><td>Very many uses, very strict data rules, one narrow task</td></tr></table></div>
<p>The rule: begin with a service, <b>behind a thin layer of your own</b>. Collect 100 photos for which Lena knows the answer. With these you test every model and every new version. This small collection is worth more than the model itself. The AI Engineering course shows how it's done.</p>
`
    },
    {
      heading: 'What\'s never left out',
      html: `
<ul><li><b>A person decides</b> where it counts. Lena sees the guess and confirms it.</li><li><b>It says what it is:</b> "First guess by a computer. Lena will look at it by tomorrow." In the EU, the AI Act demands that people know when they're dealing with an AI.</li><li><b>Plan B:</b> if the service is gone or wrong, everything goes on as before: photo to Lena.</li><li><b>A ceiling</b> for the bill.</li></ul>
`,
      tip: 'Ask before every AI function: "What happens if it\'s wrong one time in ten?" With a suggestion for Lena: nothing. With poison for a plant: a dead plant. Build the first one.'
    }
  ],
  exercises: [
    {
      id: 'adding-ai-1',
      title: 'Good first use?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Risky'],
      items: [
      { text: 'Suggest to Lena what it could be. She confirms', bucket: 'Good', why: 'A mistake costs five seconds.' },
      { text: 'Tell customers straight away how much poison to spray', bucket: 'Risky', why: 'A mistake costs plants, or more.' },
      { text: 'Sort photos: is there a plant in it at all?', bucket: 'Good', why: 'If in doubt, on to Lena.' },
      { text: 'Cancel bookings by itself if the photo looks harmless', bucket: 'Risky', why: 'A decision about people.' },
      { text: 'Draft an answer in Lena\'s tone, she changes and sends it', bucket: 'Good', why: 'A person reads it.' },
      { text: 'Put the customers\' names and addresses into a prompt "to be more personal"', bucket: 'Risky', why: 'Data that nobody needs there.' }
    ]
    },
    {
      id: 'adding-ai-2',
      title: 'The new version',
      instructions: `<p>The supplier writes: "Our model will be switched off in three months. The successor is better in every way." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Change on the last day', why: 'And find out what\'s different on that evening.' },
      { text: 'Run our 100 photos through the new one, compare, look at the differences with Lena, then change', why: 'That\'s what the collection is for.' },
      { text: 'Trust them, "better in every way"', why: 'On average. Perhaps not with ferns.' },
      { text: 'Stay with the old one', why: 'It will be switched off.' }
    ],
      answer: 1,
      explain: 'Treat a model like any part from outside: with a test of your own.'
    }
  ],
  quiz: [
    { q: 'What is special about an AI model as a part of your system?', options: ['It\'s always right', 'It\'s sometimes wrong and sounds sure of itself all the same', 'It\'s free'], answer: 1, explain: 'That\'s why somebody decides where it counts.' },
    { q: 'What helps you when a model is replaced?', options: ['Your own collection of examples with right answers', 'The advertising of the supplier', 'Waiting'], answer: 0, explain: 'Run it through, compare, then decide.' },
    { q: 'When is it worth running a model yourself?', options: ['Always, for safety', 'Never', 'With very many uses, very strict rules for data, or one narrow task'], answer: 2, explain: 'Otherwise a service is quicker and cheaper.' }
  ],
  project:
  {
    id: 'adding-ai-p',
    title: 'An AI function, honestly planned',
    instructions: `<p>Plan one AI function for a product of your choice.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does it do, and who benefits?', placeholder: '...', rows: 4 }, { label: '2. What happens if it\'s wrong one time in ten?', placeholder: '...', rows: 4 }, { label: '3. Which data go to whom?', placeholder: '...', rows: 4 }, { label: '4. How do you test it? (your 100 examples)', placeholder: '...', rows: 4 }, { label: '5. Plan B, and a ceiling for the costs', placeholder: '...', rows: 4 }],
    checklist: ['A person decides where it counts', 'It\'s visible that it\'s an AI', 'I\'ve worked out what it costs'],
    model: `<p><b>What:</b> the tool library: a photo of a broken part, and the AI suggests which spare part it could be. Saves Tom ten minutes each time.</p>
<p><b>Wrong:</b> Tom sees the mistake at once, because he holds the part in his hand.</p>
<p><b>Data:</b> only the photo. No names.</p>
<p><b>Test:</b> 60 old photos with the right part number. At least 45 must be right among the first three suggestions.</p>
<p><b>Plan B:</b> the paper catalogue. <b>Ceiling:</b> $5 a month, that's about 1,000 photos.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
