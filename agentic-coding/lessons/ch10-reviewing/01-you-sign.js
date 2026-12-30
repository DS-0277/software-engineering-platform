window.LESSONS.push({
  id: 'you-sign',
  title: 'You sign for it',
  summary: 'Responsibility, and code that you can\'t explain.',
  sections: [
    {
      heading: 'Whose code is it?',
      html: `
<p>The agent wrote it. But your name is on it. If Bea can't sell her honey on Saturday, she doesn't ring up a model. She rings you. "The AI did that" isn't an answer. It's like a master joiner saying: "The apprentice did that."</p>
<p>That sounds stricter than it is. It leads to a simple rule: <b>don't merge anything that you can't explain.</b> Not every line by heart, but: what does it do, why this way, and what happens when it goes wrong?</p>
`
    },
    {
      heading: 'What to do when you don\'t understand it',
      html: `
<ol><li><b>Ask.</b> "Explain this function with the example of 350 g." Agents are patient at that</li><li><b>Try it out.</b> Change a value and predict what happens. If you're wrong, you haven't understood it yet</li><li><b>Have it made simpler.</b> "Write it so that a beginner can read it." It's surprising how often it then gets shorter as well</li><li><b>Leave it out.</b> What nobody here can explain, nobody here can repair on Saturday</li></ol>
`
    }
  ],
  exercises: [
    {
      id: 'you-sign-1',
      title: 'Saturday, 8:20',
      instructions: `<p>The order page shows prices that are 100 times too high. You open the function: 60 lines, very elegant, from an agent. You approved it on Thursday, because the tests were green.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave everything as it is, and let the agent look for the fault while people order', why: 'Perhaps. But you can\'t tell whether its explanation is right.' },
      { text: 'Go back to the last good version, then have it explained in peace', why: 'With the undo from Chapter 4, that takes a minute. And next time, you\'ll read it before.' },
      { text: 'Close the page until Monday', why: 'It works too, but 200 customers are standing at the gate.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'The agent\'s code caused damage. Who\'s responsible?', options: ['The agent that wrote it', 'Nobody', 'Whoever approved it'], answer: 2, explain: 'Your name is on it.' },
    { q: 'You don\'t understand a function, but the tests are green. What do you do?', options: ['Merge it, because green tests prove that it\'s understandable', 'Have it explained or simplified, before you merge it', 'Delete the tests'], answer: 1, explain: 'What nobody understands can\'t be repaired by anybody.' },
    { q: 'How do you notice that you\'ve really understood it?', options: ['You can predict what happens when a value changes', 'It seems familiar to you', 'The explanation was well written'], answer: 0, explain: 'A good explanation gives a good feeling. A prediction can be wrong.' }
  ],
  project:
  {
    id: 'you-sign-p',
    title: 'Your signature',
    instructions: `<p>Take the last larger change that an agent (or somebody else) made in your project, and explain it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does it do, in two sentences, without technical words?', placeholder: '...', rows: 4 }, { label: '2. Why this way? What would have been the alternative?', placeholder: '...', rows: 4 }, { label: '3. What happens if it goes wrong? Who\'ll notice?', placeholder: '...', rows: 4 }, { label: '4. Which place could you NOT explain? What did you do then?', placeholder: '...', rows: 4 }],
    checklist: ['I explained it aloud, or to somebody', 'There\'s nothing left in it that I only believe'],
    model: `<p><b>Does:</b> shows how many people are coming to the rehearsal. Counts only the last answer of each person.</p>
<p><b>Why:</b> the alternative was a counter that goes up and down. With two answers at the same time, it would be wrong.</p>
<p><b>Goes wrong:</b> Anna sees "0 coming" and rings me.</p>
<p><b>Not explained:</b> a <code>Map</code> with keys made of two values. Had it explained with three members, then renamed it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
