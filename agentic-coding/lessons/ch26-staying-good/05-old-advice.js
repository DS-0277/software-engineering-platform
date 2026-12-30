window.LESSONS.push({
  id: 'old-advice',
  title: 'Old advice',
  summary: 'Tips that newer models made unnecessary.',
  sections: [
    {
      heading: 'Good advice with an expiry date',
      html: `
<p>Many tips on the web were right <b>when they were written</b>. They made up for a weakness that's since been fixed. Today, they cost tokens, or even do harm:</p>
<div class="tbl"><table><tr><th>Old tip</th><th>Why it was good</th><th>Today</th></tr><tr><td>"Think step by step"</td><td>models answered too quickly</td><td>they think by themselves; there's a dial for effort</td></tr><tr><td>"You're a senior engineer with 20 years of experience"</td><td>set the tone</td><td>a fact about your project helps more</td></tr><tr><td>"IMPORTANT!!! NEVER EVER!!!"</td><td>rules were overlooked</td><td>newer models take it <b>too</b> literally, and overdo it. Say it calmly, with a reason</td></tr><tr><td>Pasting all the files into the chat</td><td>it couldn't look by itself</td><td>it finds them. Say where, if you know</td></tr><tr><td>"Summarise the conversation every ten messages"</td><td>small windows</td><td>start again, or <code>/compact</code> with a hint</td></tr><tr><td>Prescribing each step for simple things</td><td>got lost otherwise</td><td>say the goal and the proof</td></tr><tr><td>"I'll tip you $200"</td><td>somebody once measured something</td><td>nobody needs that</td></tr></table></div>
`
    },
    {
      heading: 'What hasn\'t gone out of date',
      html: `
<p>Goal, reason, limits, proof (Chapter 5). It isn't there because models are weak, but because <b>nobody can read your mind.</b> This is how you can tell the difference: does the tip make up for a weakness of the <b>model</b>? It expires. Does it give <b>information that only you have</b>? It stays.</p>
`
    },
    {
      heading: 'Trying it out instead of believing',
      html: `
<p>You can test any rule in ten minutes: <b>take it out, run three tasks from your test set, compare.</b> No difference? Then away with it. That holds for your own rules in AGENTS.md too, and for this course.</p>
`
    }
  ],
  exercises: [
    {
      id: 'old-advice-1',
      title: 'Expired, or still good?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Expired', 'Still good'],
      items: [
      { text: '"Take a deep breath and think step by step"', bucket: 'Expired', why: 'Makes up for an old weakness' },
      { text: '"Orders close on Friday at 18:00, including 18:00"', bucket: 'Still good', why: 'Only you know that' },
      { text: '"ALWAYS!!! use the search tool!!!"', bucket: 'Expired', why: 'Then it searches even when it doesn\'t need to' },
      { text: '"Show me the test failing first"', bucket: 'Still good', why: 'A proof' },
      { text: '"You\'re the best programmer in the world"', bucket: 'Expired', why: 'Says nothing about your project' },
      { text: '"Because Bea has an old phone"', bucket: 'Still good', why: 'A reason. With it, it can decide by itself' }
    ]
    }
  ],
  quiz: [
    { q: 'How do you recognise advice that\'ll expire?', options: ['It makes up for a weakness of the model', 'It\'s short and sounds simple, like an old saying', 'It\'s about tests'], answer: 0, explain: 'What only you know doesn\'t expire.' },
    { q: 'What can happen with "IMPORTANT!!! ALWAYS!!!" with newer models?', options: ['Nothing, capitals are ignored', 'They overdo it and apply the rule where it doesn\'t fit', 'They refuse'], answer: 1, explain: 'Calmly, with a reason.' },
    { q: 'How do you find out whether a rule still helps?', options: ['Ask the agent whether it still needs the rule', 'Ask on the web', 'Take it out, run a few tasks, compare'], answer: 2, explain: 'Ten minutes beat any opinion.' }
  ],
  project:
  {
    id: 'old-advice-p',
    title: 'Clear out',
    instructions: `<p>Go through your instructions line by line.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many lines are there?', placeholder: '...', rows: 4 }, { label: '2. Which ones make up for a weakness of the model?', placeholder: '...', rows: 4 }, { label: '3. Which one did you take out for a test? Result?', placeholder: '...', rows: 4 }, { label: '4. Which one is shouting? Write it calmly, with a reason', placeholder: '...', rows: 4 }, { label: '5. When do you clear out next?', placeholder: '...', rows: 4 }],
    checklist: ['At least one line\'s gone', 'I\'ve tried it out and not only believed it'],
    model: `<p><b>Lines:</b> 31.</p>
<p><b>Weakness:</b> "think carefully", "be thorough", "never use placeholders".</p>
<p><b>Out:</b> all three. Three tasks, no difference.</p>
<p><b>Shouting:</b> "NEVER TOUCH PHOTOS!!!" became "Originals in photos/ can't be replaced, there's only this one copy. Work in public/new."</p>
<p><b>Next:</b> on 1 June.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
