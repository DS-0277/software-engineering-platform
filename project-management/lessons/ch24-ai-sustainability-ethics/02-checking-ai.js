window.LESSONS.push({
  id: 'checking-ai',
  title: 'Checking its work',
  summary: 'Invented facts, missing context and private data.',
  sections: [
    {
      heading: 'It sounds right',
      html: `
<p>An AI assistant writes what <i>sounds likely</i>. Most of the time, that's also right. When it isn't, it sounds exactly the same. There's no wobble in its voice. It can invent a paragraph of a law, a study, a number or a name (this is called <i>hallucinating</i>), and it'll add the source as well.</p>
<p>Four kinds of mistakes to look for:</p>
<ol><li><b>Invented:</b> facts, numbers, quotes, sources that don't exist.</li><li><b>Out of date:</b> the rule from two years ago.</li><li><b>Missing:</b> it doesn't know that Mr Berg has a lawyer.</li><li><b>Smoothed over:</b> "slight delays". It likes to be pleasant, and makes red into amber.</li></ol>
<p>And: whoever signs it is responsible for it. "The AI wrote that" isn't an answer that a customer, a judge or Rosa will accept.</p>
`
    },
    {
      heading: 'How to check, quickly',
      html: `
<ul><li><b>Every number, every name, every date</b> against the source. That takes two minutes for a page.</li><li><b>Every "according to ..."</b>: open it. Does it exist? Does it say that?</li><li><b>What isn't in there?</b> Put your three most important points beside it. Are they in it?</li><li><b>Ask it:</b> "Which of these statements aren't in my notes?" It doesn't find everything, but some.</li><li>The larger the damage would be, the more thoroughly: thank-you note, one look; safety instructions, a specialist.</li></ul>
`,
      tip: 'Read AI texts as if a very diligent trainee had written them on the first day: eloquent, eager, and with no idea who Mr Berg is.'
    }
  ],
  exercises: [
    {
      id: 'checking-ai-1',
      title: 'How thoroughly do you check?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A quick look', 'Every number and name', 'A specialist has to look at it'],
      items: [
      { text: 'Ideas for the name of a cake', bucket: 'A quick look', why: '' },
      { text: 'A thank-you note to the team', bucket: 'A quick look', why: '' },
      { text: 'A status report for Rosa', bucket: 'Every number and name', why: '' },
      { text: 'Minutes with decisions', bucket: 'Every number and name', why: '' },
      { text: 'A clause in the contract with the kitchen builder', bucket: 'A specialist has to look at it', why: '' },
      { text: 'Instructions for the gas connection', bucket: 'A specialist has to look at it', why: '' }
    ]
    },
    {
      id: 'checking-ai-2',
      title: 'The perfect source',
      instructions: `<p>The assistant writes: "According to a 2024 study by the University of Uppsala, 73% of all café openings are postponed." You'd love to use it. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look for the study. If you can\'t find it, the sentence goes.', why: 'Invented studies are among the most common mistakes.' },
      { text: 'Write "around 70%", to be safe.', why: 'Around 70% of something invented.' },
      { text: 'Ask the assistant whether it\'s sure.', why: 'It\'ll say yes. Or it\'ll apologise, and invent another one.' },
      { text: 'Use it, there\'s a source.', why: 'Have you seen it?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does it mean when an AI "hallucinates"?', options: ['It\'s too slow', 'It states something invented as if it were a fact', 'It refuses to answer', 'It repeats itself'], answer: 1, explain: 'And it sounds just as confident as when it\'s right.' },
    { q: 'Who\'s responsible for a report that an AI wrote and you sent?', options: ['The maker of the AI', 'Nobody', 'You', 'The IT department'], answer: 2, explain: 'Whoever signs answers for it.' },
    { q: 'What\'s the quickest useful check?', options: ['Reading it aloud', 'Compare all numbers, names and dates with the source', 'Running the spell check', 'Asking the AI whether it\'s right'], answer: 1, explain: 'And then ask: what\'s missing?' }
  ],
  project:
  {
    id: 'checking-ai-p',
    title: 'Check something',
    instructions: `<p>Take a text by an AI assistant (or any text on the internet) with at least five facts.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five facts', placeholder: '...', rows: 4 }, { label: '2. For each: where did you check, and was it right?', placeholder: '...', rows: 4 }, { label: '3. What\'s missing that a person from your project would\'ve mentioned?', placeholder: '...', rows: 4 }, { label: '4. Your own checking rule, in one sentence', placeholder: '...', rows: 4 }],
    checklist: ['I really opened the sources', 'I found at least one thing that needed changing', 'My rule fits onto a sticky note'],
    model: `<p><b>Text:</b> "How to look after a fig in a pot", 9 facts, five checked.</p>
<p><b>Right:</b> needs sun; water more in summer; can go down to about minus 10 for a short time (book from the library: right for older plants, not for young ones!). <b>Wrong:</b> "repot every year" (every two to three). <b>Not found:</b> "Figs like coffee grounds, says the Royal Institute". There's no such institute.</p>
<p><b>Missing:</b> that ours is on the fourth floor and the wind knocks it over.</p>
<p><b>Rule:</b> "Numbers, names, sources: open it or cross it out."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
