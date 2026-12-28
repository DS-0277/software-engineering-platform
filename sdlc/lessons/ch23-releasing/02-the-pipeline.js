window.LESSONS.push({
  id: 'the-pipeline',
  title: 'The pipeline',
  summary: 'An assembly line for changes: what runs, in what order, and what stops it.',
  sections: [
    {
      heading: 'Three words with a C',
      html: `
<ul><li><b>Continuous integration (CI):</b> every change is built and tested at once.</li><li><b>Continuous delivery (CD):</b> after that, it <i>could</i> go out at any time. A person presses the button.</li><li><b>Continuous deployment:</b> it goes out by itself if everything's green.</li></ul>
<p>For Plant Clinic's web page, Little Oak chooses the second one until the fair, then the third. For the phone app and the desk program, there's always a person in between, and a store.</p>
`
    },
    {
      heading: 'The order',
      html: `
<ul><li><b>Fast and cheap first.</b> Whoever forgot a comma should know after one minute.</li><li><b>Side by side</b> what doesn't need each other.</li><li><b>One red stops everything.</b> No "it's always red, just go on".</li><li><b>The pipeline is code</b>, lives beside the product, and changes are reviewed.</li><li><b>Keep the keys short-lived.</b> The pipeline can publish. Whoever steals its key can too.</li></ul>
<p>How to build pipelines in all detail is taught in the DevOps course. Here it's about what has to be in yours, and why.</p>
`,
      tip: 'Measure how long a change needs from the merge to the customers. It\'s one of the five numbers from the DORA research (Chapter 27), and it says more about a team than any plan.'
    }
  ],
  exercises: [
    {
      id: 'the-pipeline-1',
      title: 'The pipeline has been red since yesterday',
      instructions: `<p>A test for the calendar fails now and then. Jonas wants to get a small text live quickly.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Press "Again" until it\'s green', why: 'Sometimes there really is a double booking behind it.' },
      { text: 'Take the test out for a moment', why: '"For a moment" usually lasts a year.' },
      { text: 'Repair the test or the fault first, everybody together, nothing else is merged', why: 'As long as the line\'s stopped, nobody can release anything. That\'s why it comes first.' },
      { text: 'Go around the pipeline from the laptop', why: 'Then live no longer matches the code, and nobody knows it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s the difference between continuous delivery and continuous deployment?', options: ['With delivery, a person presses the button; with deployment, it goes out by itself', 'Delivery is for parcels', 'Deployment is without tests'], answer: 0, explain: 'In both cases, everything\'s always ready to go out.' },
    { q: 'Which jobs come first?', options: ['The longest ones', 'The fast ones that find a lot', 'The ones with the nicest names'], answer: 1, explain: 'Quick answers are worth the most.' },
    { q: 'Why does staging need as many rows as real life?', options: ['For the look of it', 'So that the disk is full', 'Because some faults only show up with large amounts'], answer: 2, explain: '0.1 seconds with 20 rows can be 40 minutes with 300,000.' }
  ],
  project:
  {
    id: 'the-pipeline-p',
    title: 'Your line',
    instructions: `<p>Design a pipeline for your product, on one page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The jobs, with the minutes and what each one finds', placeholder: '...', rows: 4 }, { label: '2. What runs side by side, what waits for what?', placeholder: '...', rows: 4 }, { label: '3. How long until a clean change is live?', placeholder: '...', rows: 4 }, { label: '4. Where does a person press a button? Why there?', placeholder: '...', rows: 4 }, { label: '5. Which keys does it have, and who could steal them?', placeholder: '...', rows: 4 }],
    checklist: ['Each job finds something that no other one finds', 'Going live waits for everything that can turn red', 'At most 25 minutes, or a reason'],
    model: `<p><b>Jobs:</b> format (10 s), unit tests (20 s), start with a copy of the real data (1 min), pack (1 min).</p>
<p><b>Side by side:</b> the first two. Packing waits for all.</p>
<p><b>Until live:</b> 3 minutes, and then I walk to the counter with a stick.</p>
<p><b>Button:</b> Ana says when. Never on Saturday morning.</p>
<p><b>Keys:</b> none, a stick. Whoever takes the stick has the program, but no data.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
