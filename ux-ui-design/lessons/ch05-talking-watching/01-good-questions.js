window.LESSONS.push({
  id: 'good-questions',
  title: 'Good questions',
  summary: 'Open, about the past, and never leading.',
  sections: [
    {
      heading: 'The question makes the answer',
      html: `
<p>Mai and Priya talk to the same passenger.</p>
<p>Priya: "You'd like to be warned about the wind in the app, wouldn't you?" "Yes, sure."</p>
<p>Mai: "Tell me about the last time your ferry didn't sail." The passenger talks for eleven minutes: about a neighbour who works at the harbour and writes a message to the whole street. There's a warning system already! Nobody in the company knew about it.</p>
<p>Priya's question had only one answer. Mai's question opened a door.</p>
`
    },
    {
      heading: 'Three rules',
      html: `
<ol><li><b>Open instead of closed.</b> Begin with <i>how, what, when, tell me</i>. Whatever can be answered with yes or no usually is.</li><li><b>The past instead of the future.</b> "When did you last ...?" Not: "Would you ...?" Memories have details, wishes don't.</li><li><b>Neutral instead of leading.</b> The answer mustn't be hidden in the question. "How was that?" Not: "Was that annoying?"</li></ol>
`
    },
    {
      heading: 'From wish to story',
      html: `
<p>People love to tell you what you should build: "You need a map!" Take the wish seriously, but don't write it down as an order. Ask about the story behind it: "When did you last need a map?" "On Tern. I had an hour and didn't know if the lighthouse was too far."</p>
<p>Perhaps the answer is a map. Perhaps it's one line on the ticket: "Lighthouse: 20 minutes' walk".</p>
`,
      tip: 'Write your questions on a card. Cross out each one that can be answered with yes or no. Then cross out those that contain the word "would".'
    }
  ],
  exercises: [
    {
      id: 'good-questions-1',
      title: 'What\'s wrong with it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Leading', 'Closed', 'About the future', 'Good', 'Two at once'],
      items: [
      { text: '"How annoying is the queue for you?"', bucket: 'Leading', why: 'It says already that it is annoying.' },
      { text: '"Do you use the timetable?"', bucket: 'Closed', why: 'Yes or no, and that\'s it.' },
      { text: '"Would you pay $1 for a seat at the window?"', bucket: 'About the future', why: 'People don\'t know. And talking doesn\'t cost a dollar.' },
      { text: '"Tell me about your last trip with the bicycle."', bucket: 'Good', why: 'Open, past, neutral.' },
      { text: '"How do you find the prices and the times?"', bucket: 'Two at once', why: 'Which one will be answered?' },
      { text: '"What did you do next?"', bucket: 'Good', why: 'Short and open.' },
      { text: '"Most people find the app confusing. And you?"', bucket: 'Leading', why: 'Hardly anyone says after that: not me.' }
    ]
    },
    {
      id: 'good-questions-2',
      title: 'Five questions, repaired',
      instructions: `<p>Rewrite each question so that it's open, about the past, and neutral.</p>`,
      kind: 'doc',
      title: 'Questions for the talk',
facts: '<ol><li>"Do you often travel with children?"</li><li>"Would you use a map in the app?"</li><li>"The ticket machine is slow, isn\'t it?"</li><li>"How satisfied are you with our friendly staff?"</li></ol>',
parts: [
  { id: 'a', label: '1. Children', rows: 2, need: [[['tell me', 'how', 'what', 'when', 'describe'], 'Open'], [['last', 'did', 'was'], 'About something that really happened'], [['child', 'children', 'kids', 'family'], 'Still about children']] },
  { id: 'b', label: '2. Map', rows: 2, need: [[['tell me', 'how', 'what', 'when', 'describe', 'where'], 'Open'], [['last', 'did', 'was'], 'About the past'], [{ not: ['would', 'app', 'map'] }, 'Neither "would" nor the solution']] },
  { id: 'c', label: '3. Machine', rows: 2, need: [[['tell me', 'how', 'what', 'when', 'describe'], 'Open'], [{ not: ['slow', "isn't it", 'annoying', 'long'] }, 'No verdict in the question']] },
  { id: 'd', label: '4. Staff', rows: 2, need: [[['tell me', 'how', 'what', 'when', 'describe'], 'Open'], [{ not: ['friendly', 'satisfied', 'good'] }, 'No praise in the question'], [['last', 'did', 'was'], 'About the past']] }
],
check: ['I would like to answer these questions myself'],
      hint: '"Tell me about the last time you ..." nearly always works.',
      solution: `a: Tell me about your last trip with children.
b: How did you find your way when you were last on one of the islands?
c: What happened when you last bought a ticket at the machine?
d: When did you last speak with somebody from our staff, and what was it about?`
    },
    {
      id: 'good-questions-3',
      title: 'An awkward answer',
      instructions: `<p>A passenger says: "I'd never buy a ticket on the phone." What do you ask?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"But it\'s really safe!"', why: 'Now you\'re selling something.' },
      { text: '"How did you buy your last one?"', why: 'From the principle back to the event. You\'ll hear what "never" means.' },
      { text: '"Because of the data protection?"', why: 'Now that\'s the reason, at least from today on.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which question brings the most?', options: ['"Do you like buying tickets online?"', '"How did you buy your last ticket?"', '"Would you buy online if it were easier and faster than today?"'], answer: 1, explain: 'Open, about something that really happened, without a verdict.' },
    { q: '"The queue is annoying, isn\'t it?" What\'s the problem?', options: ['The question contains the answer', 'It\'s too personal', 'It\'s about the past instead of the future'], answer: 0, explain: 'Most people politely agree, and you\'ve learned nothing.' },
    { q: 'A passenger says: "You need a map!" What do you do with it?', options: ['Write it down as a requirement', 'Explain that maps are expensive to make and to keep up to date', 'Ask when they last missed one'], answer: 2, explain: 'Behind the wish is a situation. For that one, there may be a better solution.' },
    { q: 'Why are questions beginning with "Would you ..." weak?', options: ['They\'re impolite', 'People guess and want to be nice', 'They\'re hard to understand for people who speak little English'], answer: 1, explain: 'Ask for what has happened. It has details.' }
  ],
  project:
  {
    id: 'good-questions-p',
    title: 'Ten minutes, one person',
    instructions: `<p>Ask someone how they planned their last trip. Any trip. Only listen and ask.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your first question, word for word', placeholder: '...', rows: 4 }, { label: 'The best follow-up question you asked', placeholder: '...', rows: 4 }, { label: 'A question that didn\'t work, and why', placeholder: '...', rows: 4 }, { label: 'Something you\'d never have guessed', placeholder: '...', rows: 4 }, { label: 'Something the person wished for. What\'s the story behind it?', placeholder: '...', rows: 4 }],
    checklist: ['The other person spoke for at least three quarters of the time', 'I didn\'t suggest any solution'],
    model: `<p><b>First:</b> "How did you decide on your last weekend away?"</p>
<p><b>Best:</b> "And before that?" It turned out that it began weeks earlier, with a photo from a colleague.</p>
<p><b>Didn't work:</b> "Was the hotel good?" "Yes."</p>
<p><b>Never guessed:</b> all the tickets get printed, although they're on the phone, because the battery once died.</p>
<p><b>Wish:</b> "one app for everything". The story: four different e-mails in front of the station, in the rain.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
