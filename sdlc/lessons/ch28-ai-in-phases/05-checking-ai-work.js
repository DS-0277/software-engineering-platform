window.LESSONS.push({
  id: 'checking-ai-work',
  title: 'Checking its work',
  summary: 'Six faults that look perfectly good, and one person who\'s responsible.',
  sections: [
    {
      heading: 'It looks right',
      html: `
<p>Code by a tired person looks tired. Code by an agent always looks fresh: good names, tidy comments, green tests. Your most important signal, "This looks odd", is missing. So you have to check <b>differently</b>:</p>
<ol><li><b>Compare it with the agreement</b>, not with the comment above it</li><li><b>Edges:</b> exactly 24, zero, twice, somebody else's</li><li><b>What's missing?</b> Errors, rights, "not found". What isn't there is hard to see</li><li><b>The tests:</b> do they check the rule, or do they repeat the code?</li><li><b>Too much?</b> Functions that nobody ordered</li><li><b>Packages:</b> do they exist, do you need them?</li></ol>
`
    },
    {
      heading: 'Who\'s responsible?',
      html: `
<p>The person who merges it. Always. "The AI wrote that" is as much of an answer as "The keyboard wrote that." That's why there's one simple rule in many teams: <b>don't merge anything that you couldn't explain.</b></p>
<p>And the amount has to fit. If an agent produces 2,000 lines a day, and a person can really check about 400, then 1,600 are unchecked. The bottleneck isn't writing any more. It's understanding.</p>
`,
      tip: 'Let the agent explain the change to you <i>before</i> you read it, and then look for the place where the explanation and the code don\'t match. That\'s where it usually gets interesting.'
    }
  ],
  exercises: [
    {
      id: 'checking-ai-work-1',
      title: '1,900 lines, all green, Friday, 15:00',
      instructions: `<p>A colleague: "The agent did that in an hour. Could you just quickly approve it?"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look at the first 100 lines and approve', why: 'Then it says that somebody has checked it.' },
      { text: 'Approve, it\'s green', why: '"Just quickly" and "1,900 lines" don\'t go together.' },
      { text: 'Give it back: please in five parts, with what was agreed on for each. Then I\'ll look at the first one today', why: 'Small isn\'t politeness, it\'s the only way to see anything.' },
      { text: 'Refuse because an AI was involved', why: 'The origin isn\'t the problem. The size is.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why is AI code harder to check?', options: ['It\'s written in another language', 'It always looks tidy, even if it\'s wrong', 'It\'s always longer'], answer: 1, explain: 'The signal "looks odd" is missing.' },
    { q: 'Who\'s responsible for merged code that an agent wrote?', options: ['The maker of the agent', 'Nobody', 'The person who merged it'], answer: 2, explain: 'So only merge what you can explain.' },
    { q: 'What do you look for that isn\'t there?', options: ['Missing cases: errors, rights, "not found", twice', 'Missing comments', 'Missing colours'], answer: 0, explain: 'What\'s missing is the hardest thing to see.' }
  ],
  project:
  {
    id: 'checking-ai-work-p',
    title: 'Your checklist for foreign code',
    instructions: `<p>Write the list that you'll go through from now on, whether a person or a machine wrote it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you look at first?', placeholder: '...', rows: 4 }, { label: '2. Which edges are there in *your* product?', placeholder: '...', rows: 4 }, { label: '3. How do you check the tests?', placeholder: '...', rows: 4 }, { label: '4. How many lines at a time?', placeholder: '...', rows: 4 }, { label: '5. When do you say no?', placeholder: '...', rows: 4 }],
    checklist: ['At most eight points', 'Tried out on a real change', '"Can I explain it?" is on the list'],
    model: `<ol><li>What was agreed on? Is it in there, all of it, nothing else?</li><li>Edges: 0 days, last day, closed day, somebody else's loan, twice.</li><li>Break the code once: does a test turn red?</li><li>New packages? Why?</li><li>What happens in case of an error?</li><li>Could I explain it to Karl?</li></ol>
<p><b>Lines:</b> 200, then a coffee.</p>
<p><b>No:</b> if I need more than ten minutes to understand what it's for.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
