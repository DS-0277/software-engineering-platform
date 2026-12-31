window.LESSONS.push({
  id: 'ai-research',
  title: 'AI in research',
  summary: 'Summaries checked against the notes, and no invented users.',
  sections: [
    {
      heading: 'Twelve talks in twelve seconds',
      html: `
<p>Mai has twelve interviews, 140 pages. An AI sums them up in twelve seconds, neatly, with headings. Five findings. Four are right. The fifth sounds best of all, and <b>nobody ever said it.</b></p>
`
    },
    {
      heading: 'How to do it properly',
      html: `
<ol><li><b>Read or listen to three talks yourself first.</b> Then you have a feeling for what's going on.</li><li><b>Ask for the evidence:</b> <i>"For every finding, the exact quote and the number of the interview. If there's none, write 'no evidence'."</i></li><li><b>Look the quotes up.</b> AI invents quotes too. Search for the exact words in the notes.</li><li><b>Ask for contradictions:</b> <i>"What speaks against it? Who said the opposite?"</i></li><li><b>Count yourself.</b> "Most" is a number. How many of twelve?</li><li><b>Write "assumption"</b> where it is one.</li></ol>
`
    },
    {
      heading: 'Invented users',
      html: `
<p>Some tools offer "synthetic users": an AI plays Henrik, and you interview it. It answers at once, politely, at length. <b>It's a story that sounds like research.</b> It can't know what surprises Henrik, because it only writes what's expected of a 74-year-old. And surprises are the reason for research.</p>
<p>What it can be good for: <b>practising</b> your questions before the real talk. ("Which of my questions leads the person?") Not for findings.</p>
`
    },
    {
      heading: 'Private data',
      html: `
<p>Interviews are full of private things: Leila's shifts, Henrik's eyes. Before you put notes into a tool:</p>
<ul><li><b>Did the person agree to it?</b> Put it on the consent form: "We use software with AI for evaluation."</li><li><b>May this tool do it?</b> Has your company approved it? Are the inputs used for training?</li><li><b>Take out names,</b> places and voices, as far as possible.</li></ul>
`,
      tip: 'The order "first the AI, then me" makes you lazy: you then only look for confirmation. "First me, then the AI" shows you what you\'ve missed.'
    }
  ],
  exercises: [
    {
      id: 'ai-research-1',
      title: 'Check the summary',
      instructions: `<p>Here's an AI summary and the notes that belong to it. Write the version that you'd show to Grace.</p>`,
      kind: 'doc',
      title: 'Findings, checked', facts: '<b>AI:</b> "Most passengers find the ticket machine difficult and want an app instead." <b>Notes:</b> 12 interviews. 5 people use the machine. 3 of them said that it\'s difficult: "small letters" (Henrik), "too many questions" (Marek), "it was too slow for me" (a student). Nobody said they wanted an app instead. 2 said the app logs them out.',
parts: [
  { id: 'find', label: 'The finding, with numbers', hint: 'How many out of how many?', rows: 3, need: [[['3 of', 'three of', '3 out of', 'three out of'], 'how many of how many'], [{ not: ['most passengers', 'everybody'] }, 'no "most"']] },
  { id: 'why', label: 'Evidence: at least two reasons that were really named', hint: 'With the person.', rows: 3, need: [[['letters', 'questions', 'slow'], 'a reason from the notes'], [['Henrik', 'Marek', 'student'], 'who said it']] },
  { id: 'wrong', label: 'What did the AI add?', hint: 'What isn\'t in the notes?', rows: 2, need: [[['app'], 'the wish for an app'], [['nobody', 'no evidence', 'not in', 'no one', 'invented'], 'that nobody said it']] },
  { id: 'next', label: 'What remains open?', hint: 'What would you have to find out?', rows: 2, need: [[{ min: 5 }, 'at least 5 words']] }
],
check: ['I can show a quote for every sentence.', 'I say how few people it was.'],
      solution: `find: 3 of the 5 people who use the machine find it difficult.
why: Henrik can't read the letters. Marek had to answer too many questions. A student found it too slow.
wrong: The wish for an app instead. Nobody said that. It's invented.
next: Does this also apply to more than five people? We should watch at the machine for a morning.`
    },
    {
      id: 'ai-research-2',
      title: 'There\'s no time for interviews',
      instructions: `<p>Priya suggests: "Let's ask twenty AI passengers. They cost nothing."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Talk to three real people at the pier, half an hour', why: 'Free as well, and true.' },
      { text: 'Twenty are too few, take two hundred', why: 'More copies of the same guess.' },
      { text: 'Good idea, better than nothing', why: 'You get your own expectations back, with names.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'An AI finding sounds convincing. What do you ask for?', options: ['A longer version', 'The exact quote and which interview it\'s from, and then you look it up', 'A chart, since a finding with a chart is more easily believed by the management'], answer: 1, explain: 'Quotes can be invented too.' },
    { q: 'What can synthetic users be good for?', options: ['Practising questions before the real talk', 'Replacing interviews', 'Proving with large numbers that a design works for all of the age groups in the country'], answer: 0, explain: 'They only say what\'s expected.' },
    { q: 'When should you make your own summary?', options: ['Never, that would be a waste of time now that a machine can do it in twelve seconds', 'After the AI\'s', 'Before the AI\'s'], answer: 2, explain: 'Otherwise you only look for confirmation.' }
  ],
  project:
  {
    id: 'ai-research-p',
    title: 'Have it summed up, and check',
    instructions: `<p>Take your notes from an interview (or the examples from Chapter 5) and compare your summary with one by an AI, or imagine one critically.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your own three findings, first', placeholder: '...', rows: 4 }, { label: 'The AI\'s three (or three believable wrong ones)', placeholder: '...', rows: 4 }, { label: 'Evidence for each: quote and place', placeholder: '...', rows: 4 }, { label: 'What was missing in yours, what was invented in the other?', placeholder: '...', rows: 4 }, { label: 'Which private things did you take out beforehand?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve looked up every quote word for word'],
    model: `<p><b>Mine:</b> nobody knows whose turn it is; Sam feels blamed; the list on the fridge is out of date.</p>
<p><b>AI:</b> "The housemates want reminders with sound."</p>
<p><b>Evidence:</b> none. Alex said "not another thing that beeps".</p>
<p><b>Missing in mine:</b> two people mentioned the smell in summer. True, was in the notes.</p>
<p><b>Taken out:</b> names, house number.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
