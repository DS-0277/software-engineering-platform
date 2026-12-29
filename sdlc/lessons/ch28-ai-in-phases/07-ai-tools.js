window.LESSONS.push({
  id: 'ai-tools',
  title: 'Choosing AI tools',
  summary: 'Suggestions, chat, agent, reviewer: what fits which work?',
  sections: [
    {
      heading: 'Six kinds',
      html: `
<p>Names change every few months, so choose the <b>kind</b> first:</p>
<p>Kind | Fits | Look out for <b>Suggestions while typing</b> | Known things, faster | Quickly accepted, hardly read <b>Chat beside the code</b> | Understanding, drafting, asking | You carry the code back and forth <b>Agent on your computer</b> | Whole small tickets | Rights, costs <b>Agent in the cloud</b> | Many small, clear tickets at the same time | Gets a ticket wrong while you're having lunch <b>Review tool</b> | A second pair of eyes on each change | Noise. It doesn't replace a person <b>Model on your own computer</b> | Nothing may leave the house | Needs a strong computer, and is usually weaker</p>
<p>Examples of such tools at the end of 2026: GitHub Copilot, Claude Code, OpenAI Codex, Grok Build (called Cursor until November 2026), Google's Antigravity, JetBrains' own assistant; for models on your own computer, for example Ollama. Most of them can do several of these by now. How to work with them day by day is the subject of the Agentic Coding course on the AI Engineering shelf.</p>
`
    },
    {
      heading: 'Before you sign',
      html: `
<ul><li><b>Try it out for two weeks</b> on <i>your</i> code, with three tickets that you know well</li><li><b>Data:</b> where, how long, for training? In writing</li><li><b>Costs:</b> per head or by use? Is there a limit that really stops it?</li><li><b>Way out:</b> your rules are in a file that other tools can read as well</li><li><b>Don't tie the workflow to it.</b> If the service is down tomorrow, can you still release?</li></ul>
`,
      tip: 'Take a new look every half year, not every week. Whoever changes tools every month learns tools. Whoever keeps one learns how to work with it.'
    }
  ],
  exercises: [
    {
      id: 'ai-tools-1',
      title: '"With the new tool, we\'ll only need half of the developers"',
      instructions: `<p>Mira has read that somewhere.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Let\'s look at where our time goes. Perhaps we can finish twice as many wishes, if reviewing and testing keep up"', why: 'The bottleneck moves. Whoever only looks at the writing measures the wrong place.' },
      { text: 'Nonsense, it\'s all hot air', why: 'Nor is that true. It does help, in certain places.' },
      { text: 'Agree, and look for another job', why: 'Try the number first.' },
      { text: 'Right, writing goes twice as fast', why: 'Writing was 3 of 32 days (Lesson 27.1).' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What do you choose first?', options: ['The most famous name', 'The kind of tool that fits the work', 'The most expensive model'], answer: 1, explain: 'Names change, kinds of work don\'t.' },
    { q: 'What do you have to agree on before it starts?', options: ['Which data go where, who pays how much, and what it\'s allowed to do', 'Its first name', 'The colour of the window'], answer: 0, explain: 'In writing, and with a limit.' },
    { q: 'How can you tell whether it\'s worth it?', options: ['More lines', 'A good feeling', 'More useful things go live, and it stays at least as steady'], answer: 2, explain: 'Two numbers in a pair, as in Chapter 27.' }
  ],
  project:
  {
    id: 'ai-tools-p',
    title: 'Your AI stack sheet',
    instructions: `<p>Choose what helps you, or decide against it, with reasons.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For which kind of work? How often does it happen?', placeholder: '...', rows: 4 }, { label: '2. Which kind of tool? Two that you didn\'t take, and why not', placeholder: '...', rows: 4 }, { label: '3. Data, costs, rights', placeholder: '...', rows: 4 }, { label: '4. How will you check after two months whether it\'s worth it?', placeholder: '...', rows: 4 }, { label: '5. What do you still want to be able to do without it?', placeholder: '...', rows: 4 }],
    checklist: ['First the work, then the tool', 'There\'s a number for comparing', 'It works without it, too, if need be'],
    model: `<p><b>Work:</b> understanding old code, test data. Twice a week.</p>
<p><b>Kind:</b> chat. Not taken: agent (my program has 900 lines, I like writing it), local (my laptop's from 2019).</p>
<p><b>Data:</b> no names. $20. No rights at all, it can't touch anything.</p>
<p><b>Check:</b> do I still finish one thing per Monday?</p>
<p><b>Without it:</b> I want to be able to explain everything to Karl myself.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
