window.LESSONS.push({
  id: 'agents-today',
  title: 'Agents at work today',
  summary: 'Support, research, coding, operations, and what they share.',
  sections: [
    {
      heading: 'Where they already work',
      html: `
<p>By the end of 2026, a few kinds of agents are at home in ordinary companies:</p>
<ul><li><b>Customer service</b>: answer, look up, change a booking, hand over the hard cases</li><li><b>Research</b>: ask ten questions of the web and of the company's own papers, then write a report with sources</li><li><b>Writing software</b>: the kind you met in the Agentic Coding course</li><li><b>Operations</b>: read an alarm, look at the logs, suggest a repair</li><li><b>Paperwork</b>: invoices, orders, claims, one after the other</li><li><b>Computer use</b>: click through a website that has no other way in</li></ul>
`
    },
    {
      heading: 'What they share',
      html: `
<p>They look different. Inside, they're the same: a loop, a few tools, a pile of context, a limit. What differs is <b>what they're allowed to change</b> and <b>how you notice a mistake</b>:</p>
<div class="tbl"><table><tr><th>Kind</th><th>Typical tools</th><th>How you notice a mistake</th></tr><tr><td>Service</td><td>customer list, calendar, messages</td><td>the customer complains</td></tr><tr><td>Research</td><td>search, read, take notes</td><td>check the sources</td></tr><tr><td>Software</td><td>files, commands, tests</td><td>the tests turn red</td></tr><tr><td>Operations</td><td>logs, settings, restart</td><td>the alarm comes back</td></tr><tr><td>Paperwork</td><td>read, compare, enter</td><td>the totals don't match</td></tr></table></div>
<p>That's why agents went furthest in software: tests give an answer in seconds, and Git takes everything back. When you plan an agent for another field, your first question should be: <b>what are my tests, and what is my Git?</b></p>
`,
      tip: 'In Chapters 20 to 24, you build a small one of each kind. Until then, one agent is enough: Pip at the front desk.'
    }
  ],
  exercises: [
    {
      id: 'agents-today-1',
      title: 'The easiest first agent',
      instructions: `<p>A company wants to start with one agent. Which job is the kindest to a beginner?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Look up the state of an order and draft an answer that a person sends', why: 'Reads only, easy to check, and a person stands between it and the customer.' },
      { text: 'Restart servers at night when something looks strange', why: 'Nobody is watching, and the wrong restart makes it worse.' },
      { text: 'Decide on refunds of any size', why: 'Money goes out, and the mistake shows up weeks later.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What do a research agent and a service agent have in common?', options: ['The same tools', 'A loop, tools, context and a limit', 'They work without mistakes as long as the model is large enough'], answer: 1, explain: 'The skeleton is the same. That\'s why you can learn it once.' },
    { q: 'Why did agents go furthest in writing software?', options: ['Programmers like new things', 'Code is easy', 'Tests show mistakes at once, and version control takes them back'], answer: 2, explain: 'Quick feedback and an easy way back are what any agent needs.' },
    { q: 'What decides most about how careful you have to be?', options: ['What the agent is allowed to change', 'How many tools it has', 'Which model it uses, and how well that one does in public rankings'], answer: 0, explain: 'Ten tools that only read are less dangerous than one that sends money.' }
  ],
  project:
  {
    id: 'agents-today-p',
    title: 'Look at one from outside',
    instructions: `<p>Find an agent that you can use or read about: a help chat, a research tool, a coding agent. Take it apart from outside.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which one, and what is its job?', placeholder: '...', rows: 4 }, { label: '2. Which tools must it have? What can it look at, what can it change?', placeholder: '...', rows: 4 }, { label: '3. How would you notice a mistake?', placeholder: '...', rows: 4 }, { label: '4. Where does it hand over to a person?', placeholder: '...', rows: 4 }, { label: '5. Is it an agent, or a workflow with a friendly voice? How can you tell?', placeholder: '...', rows: 4 }],
    checklist: ['I tried at least one unusual question', 'I can name one thing it isn\'t allowed to do'],
    model: `<p><b>1:</b> the help chat of my phone company.</p>
<p><b>2:</b> it can see my contract and my last three bills. It can move the date of the bill, nothing else that I found.</p>
<p><b>3:</b> the date in my account would be wrong. I'd see that at once.</p>
<p><b>4:</b> as soon as I wrote "cancel", a person came.</p>
<p><b>5:</b> a workflow, I think. Whatever I wrote, I ended up in one of five paths.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
