window.LESSONS.push({
  id: 'interview-questions',
  title: 'Questions you may get',
  summary: 'Explaining how you work with agents.',
  sections: [
    {
      heading: 'What they really want to know',
      html: `
<p>"Do you use AI?" is the warm-up. Behind it, there are three real questions:</p>
<ol><li><b>Can you program without it?</b> Do you understand what's being built?</li><li><b>Do you check?</b> Or do you wave it through?</li><li><b>Do you know the limits?</b> Data, money, security, your own ones</li></ol>
<p>Bad answers sound like advertising ("I'm ten times faster!") or like pride ("I don't need that"). Good ones sound like <b>experience: a situation, what you did, what came of it.</b> And they contain a mistake.</p>
`
    },
    {
      heading: 'The shape of a good answer',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Example</th></tr><tr><td>The point first</td><td>"I let agents build, and I check every line that touches money or access."</td></tr><tr><td>A situation</td><td>"With a pre-order shop, an agent wrote <code>price * qty</code> in dollars."</td></tr><tr><td>What you did</td><td>"The test with 3 times 4.20 turned red. Since then: whole cents, as a rule and as a test."</td></tr><tr><td>The limit</td><td>"What I don't hand over: which rules apply. I agree on those with the client."</td></tr></table></div>
<p>Forty seconds are enough. Then stop. They'll ask further if they want to know more.</p>
`,
      tip: 'Practice projects are called practice projects. "Market Day is from a course, but the decisions about X and Y were mine." Nobody minds that. What does harm is when it comes out later.'
    }
  ],
  exercises: [
    {
      id: 'interview-questions-1',
      title: '"Isn\'t that cheating, having an AI write the code?"',
      instructions: `<p>What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"I\'m responsible for each line that I merge. Let me show you how I check it."', why: 'The point, and an offer of proof.' },
      { text: '"AI writes better code than people."', why: 'And whom do they need you for, then?' },
      { text: '"Everybody does it."', why: 'May be true, but doesn\'t say anything about you.' },
      { text: '"I only use it for tiny things."', why: 'If it isn\'t true, the live exercise will show it in ten minutes.' }
    ],
      answer: 0
    },
    {
      id: 'interview-questions-2',
      title: 'Experience or advertising?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Experience', 'Advertising'],
      items: [
      { text: '"It rewrote a test so that it\'d be green. Since then, writing in test/ asks first."', bucket: 'Experience', why: 'Mistake, consequence, lock' },
      { text: '"I\'m ten times more productive with it"', bucket: 'Advertising', why: 'Measured how?' },
      { text: '"For ten tasks with a coin toss, it was 18%"', bucket: 'Experience', why: 'A small number that you can believe' },
      { text: '"I use all of the leading AI tools"', bucket: 'Advertising', why: 'And what for?' },
      { text: '"I did the design by hand, since I\'d have to look after it for years"', bucket: 'Experience', why: 'A border, with a reason' },
      { text: '"Prompt engineering expert"', bucket: 'Advertising', why: 'What does the person do on a Tuesday?' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s in a good answer on working with agents?', options: ['A real situation, what you did, and a limit', 'A list of all the tools', 'A percentage that impresses'], answer: 0, explain: 'Experience, not advertising.' },
    { q: '"Tell me about a time when the agent got it wrong." What do you do?', options: ['Say that it\'s never happened to you, because you always write very exact briefs', 'Blame the model', 'Tell a real case, how you noticed it, and what\'s prevented it since'], answer: 2, explain: 'Whoever\'s never found a mistake hasn\'t looked.' },
    { q: 'How long should an answer be?', options: ['Under a minute, then stop', 'At least five minutes', 'One word'], answer: 0, explain: 'They\'ll ask further.' }
  ],
  project:
  {
    id: 'interview-questions-p',
    title: 'Your five answers',
    instructions: `<p>Write down key points, not sentences. Then say them aloud, with a clock.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. "How do you work with coding agents?"', placeholder: 'point, situation, what you did, limit', rows: 4 }, { label: '2. "Tell me about a time when an agent got it wrong."', placeholder: '...', rows: 4 }, { label: '3. "How do you make sure that the code\'s right?"', placeholder: '...', rows: 4 }, { label: '4. "What don\'t you hand over?"', placeholder: '...', rows: 4 }, { label: '5. "What do you do about data protection?"', placeholder: '...', rows: 4 }],
    checklist: ['Each one is under a minute', 'There\'s a real mistake in at least two', 'I\'ve said them aloud to a person'],
    model: `<p><b>1:</b> Small tasks, a brief with proof, I read everything. Choir archive: 14 tasks, 11 merged on the first go.</p>
<p><b>2:</b> It made all the names public. Found it by asking: "What does a stranger see?" Now there's a test.</p>
<p><b>3:</b> Tests first, one command, then I read by risk: money and access line by line.</p>
<p><b>4:</b> What's right. Whom it's for. Everything I can't check.</p>
<p><b>5:</b> Business account, no real data, made-up singers for tests.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
