window.LESSONS.push({
  id: 'answering-to-acting',
  title: 'From answering to acting',
  summary: 'What changes when software takes its own steps.',
  sections: [
    {
      heading: 'Two ways to help',
      html: `
<p>Noor writes to a bicycle workshop: "Is my bike ready?"</p>
<p>A <b>chat assistant</b> answers with words: "Repairs usually take two days. Please ask the workshop." Friendly, and no use at all.</p>
<p>An <b>agent</b> looks. It finds Noor in the customer list, opens the repair job, sees "ready, $85" and answers with that. If Noor then says "I'll come on Friday", it can write the message, change the calendar or order a part.</p>
<p>The difference isn't that the agent is cleverer. It's often the same model. The difference is that it has <b>tools</b>, and that it decides <b>by itself what to do next</b>, step by step, until the job is done.</p>
`
    },
    {
      heading: 'A plain definition',
      html: `
<p>In this course, an <b>agent</b> is a program in which a model chooses the next step, uses tools to carry it out, looks at the result, and goes on until a goal is reached or a limit stops it.</p>
<p>Four parts are hidden in that sentence:</p>
<ul><li><b>a model</b> that chooses</li><li><b>tools</b> that touch the real world</li><li><b>a loop</b> that comes round again after every result</li><li><b>a goal and a limit</b>, so that it ends</li></ul>
<p>And an <b>agent product</b> is everything around it that makes it fit for real people: permissions, memory, tests, a screen, a way to a human. The loop is about forty lines of code. You'll write it in Chapter 3. The rest of the course is about the other 99%.</p>
`,
      tip: 'When somebody shows you "an agent", ask one question: who decides what happens next? If it\'s always the code, it\'s a workflow. That\'s no insult. The next lesson shows that it\'s often the better choice.'
    },
    {
      heading: 'What acting costs',
      html: `
<p>Words can be wrong and nothing happens. Actions stay. That changes everything you build:</p>
<div class="tbl"><table><tr><th>When it only answers</th><th>When it acts</th></tr><tr><td>A wrong sentence annoys someone</td><td>A wrong order costs money</td></tr><tr><td>One question, one reply</td><td>Ten steps, and each builds on the last</td></tr><tr><td>You test the text</td><td>You test what has really changed</td></tr><tr><td>It forgets, no harm done</td><td>It may wait three days for a part</td></tr><tr><td>Anyone may ask anything</td><td>Who may do what has to be clear</td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'answering-to-acting-1',
      title: 'Answering or acting?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Only answers', 'Acts'],
      items: [
      { text: 'Explains how to look after a chain', bucket: 'Only answers', why: 'Words, and nothing in the world changes' },
      { text: 'Moves an appointment from Friday to Monday', bucket: 'Acts', why: 'The calendar is different afterwards' },
      { text: 'Orders six brake pads because only two are left', bucket: 'Acts', why: 'Money is spent' },
      { text: 'Writes a draft that a person sends', bucket: 'Only answers', why: 'As long as a person sends it, it\'s only words' },
      { text: 'Sends a reminder to forty customers', bucket: 'Acts', why: 'Can\'t be taken back' },
      { text: 'Sums up a long repair report', bucket: 'Only answers', why: 'Reads, and changes nothing' }
    ]
    }
  ],
  quiz: [
    { q: 'What makes a program an agent?', options: ['It uses a very large model that has read everything and answers in whole sentences', 'A model chooses the next step, acts with tools, looks at the result, and goes on', 'It speaks like a person'], answer: 1, explain: 'The loop with tools is what counts, not the size and not the tone.' },
    { q: 'Noor asks "Is my bike ready?" What does an agent do that a chat assistant can\'t?', options: ['Look up Noor\'s repair job and answer with what\'s written there', 'Answer politely, in whole sentences, and remember what was said earlier in the chat', 'Answer in Noor\'s language'], answer: 0, explain: 'Both can be polite and speak many languages. Only one of them can look.' },
    { q: 'Why do actions need more care than answers?', options: ['Because they take longer', 'Because models can\'t act', 'Because they stay: money, messages and bookings can\'t always be taken back'], answer: 2, explain: 'A wrong sentence can be corrected with a second one. A sent message can\'t.' }
  ],
  project:
  {
    id: 'answering-to-acting-p',
    title: 'An action you know well',
    instructions: `<p>Think of a small job from your work or home that somebody does for others: answering, looking up, booking, ordering.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The job in one sentence', placeholder: 'Somebody at school asks for a room, and I ...', rows: 4 }, { label: '2. Which things do you look at before you answer?', placeholder: '...', rows: 4 }, { label: '3. Which things do you change?', placeholder: '...', rows: 4 }, { label: '4. Which of those changes can\'t be taken back?', placeholder: '...', rows: 4 }, { label: '5. When is the job finished?', placeholder: '...', rows: 4 }],
    checklist: ['I separated looking from changing', 'The end is something that another person could check'],
    model: `<p><b>1:</b> a neighbour wants to borrow the big ladder from our house community.</p>
<p><b>2:</b> the list on the door, the calendar, and whether the last person has brought it back.</p>
<p><b>3:</b> I write the name on the list and hand over the key.</p>
<p><b>4:</b> the key. Once it's gone, it's gone until they come back.</p>
<p><b>5:</b> when the name and the date are on the list and the key is no longer on the hook.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
