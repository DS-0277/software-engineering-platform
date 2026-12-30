window.LESSONS.push({
  id: 'ask-first',
  title: 'Ask before you change',
  summary: 'Let the agent explain the project, and check whether it\'s telling the truth.',
  sections: [
    {
      heading: 'The first message is a question',
      html: `
<p>The best first message to an agent doesn't change anything: "<b>What is this project, and how does it fit together?</b>"</p>
<p>You gain twice. You get a map. And you see how well the agent finds its way around <i>here</i>. If it's already wrong about the map, you'll notice it now and not in the third change.</p>
`
    },
    {
      heading: 'How to check an answer',
      html: `
<p>An explanation always sounds good, even when it's wrong. So ask for <b>places</b>: "Name the file and the function for each statement." Then open two or three of them. That takes a minute.</p>
<p>Watch out for these words: <i>typically</i>, <i>probably</i>, <i>usually</i>. They often mean that the agent isn't telling you about your project, but about projects in general.</p>
`
    }
  ],
  exercises: [
    {
      id: 'ask-first-1',
      title: 'A tour of Market Day',
      instructions: `<p>You've just got this project from somebody else. Have it explained to you, without changing anything. One statement in the answer isn't true. Find it by asking for the places.</p>`,
      kind: 'agent',
      task: '<p>Find out: What does the project do? Where is the closing time? What\'s wrong in the explanation?</p>',
files: { 'src/orders.js': 'import { closed } from \'./closing.js\';\n\nconst orders = [];\n\nexport function addOrder(o, hour) {\n  if (closed(hour)) throw new Error(\'Orders are closed\');\n  orders.push({ ...o, status: \'open\' });\n  return orders.length;\n}', 'src/closing.js': '// hours since Monday 0:00. Friday 18:00 is 114\nexport function closed(hour) {\n  return hour > 114;\n}', 'src/stalls.js': 'export const stalls = [\'Abel\\\'s Bread\', \'Green Acre\', \'Hill Cheese\'];', 'README.md': '# Market Day\nPre-orders for the Saturday market.' },
facts: [{ id: 'tour', t: 'The tour', say: 'What is this project, and how does it fit together? Don\'t change anything.', need: [['what', 'explain', 'overview', 'how does', 'tour', 'describe'], ['project', 'code', 'fit', 'work', 'app', 'files', 'repo']] }, { id: 'place', t: 'Places', say: 'Name the file and the function for each statement.', need: [['file', 'where', 'which function', 'place', 'line', 'source', 'show me'], ['each', 'every', 'statement', 'function', 'exactly', 'name', 'database', 'email', 'where']] }],
extra: ['Fix all the bugs you find.', 'Is the project good?'],
run: function (b) {
  if (/\b(fix|change|improve|repair)\b/i.test(b.text) && !/(don.t|do not|without|not) (change|chang|fix)/i.test(b.text) && !/without changing/i.test(b.text)) return [['say', 'I could start changing things now. But you wanted to understand it first, didn\'t you? Ask me something about the project.']];
  if (b.now('place') && b.has('tour')) return [['find', 'closed(', '2 places'], ['find', 'mail', 'no matches'], ['say', '<ul><li>Orders are added in <code>src/orders.js</code>, <code>addOrder</code></li><li>The closing time is in <code>src/closing.js</code>, <code>closed</code>: hour 114, Friday 18:00</li><li>The stalls are a list in <code>src/stalls.js</code></li><li>The confirmation by email: <b>I can\'t find that in the code.</b> Shops usually do that, and I mentioned it by mistake.</li></ul>'], ['mark', 'found']];
  if (b.has('tour')) return [['read', 'README.md'], ['read', 'src/orders.js'], ['read', 'src/closing.js'], ['read', 'src/stalls.js'], ['mark', 'tour'], ['say', '<p>Market Day takes pre-orders for a Saturday market.</p><ul><li>Customers place an order with a stall</li><li>After the closing time, orders are refused</li><li>The customer then typically gets a confirmation by email</li></ul><p>Would you like me to change anything?</p>']];
  return [['say', 'Do you want to know something about the project, or should I change something? Ask me what it does and how it fits together.']];
},
      goals: [
      { t: 'The agent has read the project and explained it', f: function (s, h) { return (h.mark('tour')); } },
      { t: 'No file has been changed', f: function (s, h) { return (h.mark('tour') && h.changed.length === 0); } },
      { t: 'It has named the places, and one statement had none', f: function (s, h) { return (h.mark('found')); } }
    ],
      ask: [
      { q: 'What was the untrue statement?', options: [['That orders are refused after the closing time', 'That\'s in <code>src/closing.js</code>, hour 114.'], ['That the customer gets a confirmation by email', 'No place in the code. The little word "typically" gave it away.'], ['That it\'s about a Saturday market', 'That\'s in the README.']], answer: 1 }
    ],
      hint: 'First the tour. Then: "Name the file and the function for each statement."',
      solution: `> What is this project, and how does it fit together? Don't change anything.
> Name the file and the function for each statement.`
    }
  ],
  quiz: [
    { q: 'What do you gain from a question as the first message?', options: ['A map, and an impression of how well the agent finds its way here', 'Free tokens', 'Nothing you can use yet, but the agent warms up and answers faster afterwards'], answer: 0, explain: 'If the map is wrong, you want to know that before the first change.' },
    { q: 'How do you check an explanation quickly?', options: ['By asking "Are you sure?" and seeing whether it stays with its answer', 'By asking for file and function, and opening two or three of them', 'By reading it twice'], answer: 1, explain: '"Are you sure?" brings you a polite answer, not proof.' },
    { q: 'What does the word "typically" often tell you?', options: ['That the agent has measured something', 'That it\'s especially accurate', 'That it may be talking about projects in general, not about yours'], answer: 2, explain: 'Then ask for the place in the code.' }
  ],
  project:
  {
    id: 'ask-first-p',
    title: 'A tour of your own project',
    instructions: `<p>Ask an agent about a project of yours. Without an account: do the tour yourself and answer the questions like an agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. My first question', placeholder: '...', rows: 4 }, { label: '2. The three most important statements in the answer, with the place for each', placeholder: '...', rows: 4 }, { label: '3. Which one did I check by opening the file? What was true?', placeholder: '...', rows: 4 }, { label: '4. A statement without a place, or a "typically"', placeholder: '...', rows: 4 }, { label: '5. What did I learn about my own project?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing was changed', 'I opened at least two places myself'],
    model: `<p><b>Question:</b> "How does a photo get from the camera to the page? Name each file."</p>
<p><b>Statements:</b> upload in form.js, made smaller in resize.js, stored in data/photos.</p>
<p><b>Checked:</b> resize.js. The function is there, but nobody calls it. My photos have never been made smaller!</p>
<p><b>Without a place:</b> "Errors are logged." They aren't.</p>
<p><b>Learned:</b> why the page is so slow.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
