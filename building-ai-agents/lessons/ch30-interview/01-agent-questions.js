window.LESSONS.push({
  id: 'agent-questions',
  title: 'Questions you may get',
  summary: 'Explaining choices and their price.',
  sections: [
    {
      heading: 'What\'s behind the questions',
      html: `
<p>"Have you built an agent before?" is only the way in. People who hire for this work mostly want to know three things:</p>
<ol><li><b>Can you tell when not to build one?</b> Whoever answers "agent" to everything is expensive</li><li><b>Do you know what it costs?</b> In money, seconds, risk, and in the time of the people who step in</li><li><b>How do you know that it's good?</b> "It worked when I tried it" ends the conversation</li></ol>
<p>A good answer names a <b>choice</b> and its <b>price</b>: "I took one agent instead of a team, because the steps depend on each other. The price: it takes 40 seconds instead of 15."</p>
`
    },
    {
      heading: 'The shape: choice, reason, price, proof',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Example</th></tr><tr><td>Choice</td><td>"Bookings are behind a lock in the code, not only in the instructions."</td></tr><tr><td>Reason</td><td>"In 60 runs, the model booked ten times although the part was missing."</td></tr><tr><td>Price</td><td>"Every new kind of work needs a line in the table."</td></tr><tr><td>Proof</td><td>"Since then: 0 of 200, and the test runs before every release."</td></tr></table></div>
<p>Under a minute. If a number comes from a practice model or from a course, say so: "That was in a simulated workshop." Nobody minds. It only gets awkward if it comes out later.</p>
`
    }
  ],
  exercises: [
    {
      id: 'agent-questions-1',
      title: 'Does the answer show a price?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['With a price', 'Without a price'],
      items: [
      { text: '"Two approvals a day, and for that, Rosa has to look at the phone each time"', bucket: 'With a price', why: 'What it brings, and what it costs somebody.' },
      { text: '"We use the most powerful model for the best quality"', bucket: 'Without a price', why: 'And the bill? The seconds?' },
      { text: '"Without memory. So Noor has to say the wish for messages again each time"', bucket: 'With a price', why: 'A deliberate gap.' },
      { text: '"A team of eight agents, so that everything\'s covered"', bucket: 'Without a price', why: 'Eight briefings, eight sources of mistakes, no word about them.' },
      { text: '"We saved the framework, but had to write the save points ourselves"', bucket: 'With a price', why: 'Both sides.' },
      { text: '"Our agent is fully autonomous"', bucket: 'Without a price', why: 'What happens when it\'s wrong?' }
    ]
    }
  ],
  quiz: [
    { q: '"Would you use an agent for that?" Which first reaction is the best one?', options: ['"Yes, of course: an agent can do all of that, and it\'d be ready by Friday."', '"What does it look like today, and are the steps always the same?"', '"No, that\'s too risky"'], answer: 1, explain: 'First understand the work, then choose the means.' },
    { q: 'What does every choice in a good answer have?', options: ['A price that\'s named', 'A well-known brand, so that the other person knows what you\'re talking about', 'A diagram'], answer: 0, explain: 'Whoever only names advantages hasn\'t built it yet.' },
    { q: 'Your best number comes from this course\'s workshop. How do you use it?', options: ['As a number from a customer project, because the difference doesn\'t matter much', 'Not at all, it isn\'t real', 'With the addition "in a simulated workshop with a practice model"'], answer: 2, explain: 'It shows that you can measure. That\'s what it\'s about.' }
  ],
  project:
  {
    id: 'agent-questions-p',
    title: 'Your five answers',
    instructions: `<p>Key points, not sentences. Then say them aloud, with a clock.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. "When would you not build an agent?"', placeholder: 'choice, reason, price, proof', rows: 4 }, { label: '2. "Tell me about a run that went wrong."', placeholder: '...', rows: 4 }, { label: '3. "How do you know that your agent is good?"', placeholder: '...', rows: 4 }, { label: '4. "How do you deal with prompt injection?"', placeholder: '...', rows: 4 }, { label: '5. "What does one finished job cost?"', placeholder: '...', rows: 4 }],
    checklist: ['Each one takes less than a minute', 'At least three of them contain a number that I measured myself', 'I\'ve said where the numbers come from'],
    model: `<p><b>1:</b> The monthly bill for the allotment club: fixed rules, 64 plots. A script, two hours, no tokens. An agent only for reading the photos.</p>
<p><b>2:</b> A blurred photo was "read" with great confidence. Found in the first ten runs. Now it asks, and a check compares it with last year.</p>
<p><b>3:</b> Ten tasks, five trials each. 46 of 50 on the last run. The four others all ended with Karin, none with a wrong number.</p>
<p><b>4:</b> I assume that it works one day. It can't send anything and can't pay. The worst that can happen is a wrong reading, and Karin sees it.</p>
<p><b>5:</b> 3 cents for the model, about 20 seconds of Karin's time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
