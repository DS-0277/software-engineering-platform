window.LESSONS.push({
  id: 'analysis-with-ai',
  title: 'Requirements and design with AI',
  summary: 'Drafts, forgotten cases, and needs that nobody has.',
  sections: [
    {
      heading: 'A good sparring partner, a bad witness',
      html: `
<p>Noor records a conversation with Paul (he agreed) and has it summarised. In 30 seconds, there's a tidy list of twelve requirements. Nine are right. Two are half right. And one has been <b>invented</b>: "Paul would like a dashboard." He never said that. It just appears in so many lists of requirements.</p>
<p>That's called a <b>hallucination</b>, and in this phase it's especially expensive: from the invented sentence comes a ticket, from the ticket comes code, and in May, Paul asks: "What's that?"</p>
`
    },
    {
      heading: 'What it\'s good for',
      html: `
<ul><li><b>Finding gaps:</b> "Here are my requirements. Which questions would a tester ask? Which cases are missing?" It's very good at that, because the usual gaps are the same everywhere</li><li><b>Changing sides:</b> "You're Mrs. Yilmaz, 64, with an old phone. What don't you understand on this page?" For ideas. It doesn't replace the real Mrs. Yilmaz</li><li><b>Drafts:</b> three versions of a sentence, a sketch of a page, a first table for the database</li><li><b>Speaking against you:</b> "Give me the three strongest arguments against my choice"</li></ul>
`
    },
    {
      heading: 'What helps against inventing',
      html: `
<ul><li><b>Demand a source:</b> "For each requirement, the exact sentence from the conversation. No sentence, no requirement"</li><li><b>Allow it not to know:</b> "Write 'not mentioned' if it wasn't discussed"</li><li><b>Show it to those who were there</b>, as early as possible</li><li><b>Real people stay real people.</b> Ten interviews with invented customers give you ten times what the internet thinks</li></ul>
`,
      tip: 'Before you record a conversation or send it to a service: ask. And look at where the recording ends up. Paul\'s voice is personal data as well.'
    }
  ],
  exercises: [
    {
      id: 'analysis-with-ai-1',
      title: '"We\'ve asked 200 AI customers, 87% would pay $40"',
      instructions: `<p>A supplier offers this to Rosa, for $900.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask for 90%', why: 'They\'ll surely be able to do that.' },
      { text: 'Great, much cheaper than real ones', why: 'Nobody of the 200 has a fern, or $40.' },
      { text: 'Good for collecting questions. For the price, ask ten real customers, or try it for a week', why: 'What people say is weak evidence. What a machine says about people is even weaker.' },
      { text: 'Ask 2,000, then it\'ll be more exact', why: 'The same guess, ten times.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s a hallucination?', options: ['A picture that\'s too colourful', 'Something invented that sounds as if it were true', 'A slow answer'], answer: 1, explain: 'The tone doesn\'t tell you whether it\'s right.' },
    { q: 'How do you make inventing harder?', options: ['Ask for the exact sentence from the source for each point', 'Ask more politely', 'Ask for longer answers'], answer: 0, explain: 'No sentence, no requirement.' },
    { q: 'What do interviews with invented customers replace?', options: ['Real interviews', 'Tests with users', 'Nothing. They only give you ideas for questions'], answer: 2, explain: 'Real people surprise you. That\'s what it\'s about.' }
  ],
  project:
  {
    id: 'analysis-with-ai-p',
    title: 'Sparring',
    instructions: `<p>Use a helper, or a friend who plays one, to check your requirements.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five requirements that you showed', placeholder: '...', rows: 4 }, { label: '2. Which questions came back? Which ones were good?', placeholder: '...', rows: 4 }, { label: '3. What was invented or didn\'t fit?', placeholder: '...', rows: 4 }, { label: '4. The best argument against your idea', placeholder: '...', rows: 4 }, { label: '5. What will you change? Who\'ll confirm it?', placeholder: '...', rows: 4 }],
    checklist: ['Each new requirement has a real person behind it', 'I\'ve thrown something out that sounded good', 'No personal data went to a service without permission'],
    model: `<p><b>Shown:</b> lend, return, remind, reserve, fees.</p>
<p><b>Good questions:</b> What if something comes back broken? Who may see who has the saw? What happens at the turn of the year?</p>
<p><b>Invented:</b> "Users expect gamification." Tom laughed for a long time.</p>
<p><b>Against it:</b> "Would a list on the wall be enough?" For six weeks, yes. We've got 140 tools.</p>
<p><b>Change:</b> a field "broken". Ana confirmed it: happens twice a month.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
