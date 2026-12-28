window.LESSONS.push({
  id: 'how-parts-talk',
  title: 'REST, GraphQL, gRPC or events',
  summary: 'Choosing how parts talk.',
  sections: [
    {
      heading: 'Four ways to have a conversation',
      html: `
<ul><li><b>REST:</b> like a menu. Each thing has an address, and you ask for it: <code>GET /visits/42</code>. Everybody understands it, every tool can do it. The usual choice.</li><li><b>GraphQL:</b> like a buffet. You say exactly what you'd like on your plate, and get it in one go. Good when many different screens need very different parts. In return, the kitchen has more to do: rights, costs and storing answers for a while get harder.</li><li><b>gRPC:</b> like a telephone line between two departments. Short, fast, with a strict contract. For services talking to each other, not for the browser.</li><li><b>Events:</b> like a noticeboard. "A visit has been booked." Whoever is interested reads it. The one who writes it doesn't know who that is.</li></ul>
<p>The first three are <b>questions</b>. Events are <b>news</b>.</p>
`
    },
    {
      heading: 'And if the server has to speak first?',
      html: `
<p>Paul's list should show new bookings by itself. Three ways, from simple to demanding:</p>
<ol><li><b>Ask again</b> every 20 seconds (polling). It isn't elegant, but it's robust. For one front desk that's enough!</li><li><b>Server-Sent Events:</b> a line stays open, and the server sends down news.</li><li><b>WebSockets:</b> both sides may speak at any time. For chats, games, writing together.</li></ol>
<p>Plant Clinic begins with number 1. If ten front desks are watching one day, it becomes number 2.</p>
`
    },
    {
      heading: 'Our choice',
      html: `
<p>REST with an OpenAPI contract. Three programs, few kinds of things, everybody knows it. Inside the application, the rooms tell each other events: "visit booked". Messages listens and writes the email. For that you don't need a special service, a table in the database is enough.</p>
`,
      tip: 'Name events in the past: <code>VisitBooked</code>, not <code>SendEmail</code>. The first is news. The second is an order, and then you might as well call directly.'
    }
  ],
  exercises: [
    {
      id: 'how-parts-talk-1',
      title: 'Question or news?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Question', 'News'],
      items: [
      { text: 'Which times are free on Tuesday?', bucket: 'Question', why: 'Somebody is waiting for the answer.' },
      { text: 'A visit has been cancelled', bucket: 'News', why: 'Several could be interested.' },
      { text: 'May this customer see this photo?', bucket: 'Question', why: 'Yes or no, now.' },
      { text: 'A photo has arrived', bucket: 'News', why: 'Make it smaller, tell Lena, count it.' },
      { text: 'How much is a visit today?', bucket: 'Question', why: 'One answer.' },
      { text: 'The payment has failed', bucket: 'News', why: 'The booking wants to know, and so does the customer.' }
    ]
    },
    {
      id: 'how-parts-talk-2',
      title: '"GraphQL is more modern"',
      instructions: `<p>Jonas suggests GraphQL. There are three programs and seven kinds of things. What do you think about?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Modern is good.', why: 'That isn\'t a need.' },
      { text: '"Are we suffering from having to fetch things several times, or too much of them? If not, REST costs us less: everybody knows it, and it\'s easy to store answers for a while."', why: 'Look for the pain first.' },
      { text: '"GraphQL is bad."', why: 'Not at all. For a company with 200 screens it\'s a blessing.' },
      { text: '"We\'ll do both."', why: 'Two of everything.' }
    ],
      answer: 1,
      explain: 'GraphQL solves a real problem. Ask whether you have it.'
    }
  ],
  quiz: [
    { q: 'What is the usual choice for an API between app and server?', options: ['REST', 'gRPC', 'Email'], answer: 0, explain: 'Everybody knows it, and every tool can do it.' },
    { q: 'What makes an event different from a question?', options: ['It\'s longer', 'It tells that something has happened, without knowing who\'s listening', 'It needs an answer'], answer: 1, explain: 'So a new listener can be added without changing the sender.' },
    { q: 'Paul\'s list should show new bookings. What\'s the simplest way that\'s good enough?', options: ['WebSockets with a service of its own', 'Paul presses F5', 'Asking again every 20 seconds'], answer: 2, explain: 'For one front desk it\'s robust, and done in an hour.' }
  ],
  project:
  {
    id: 'how-parts-talk-p',
    title: 'Conversations in your system',
    instructions: `<p>Describe how the parts of your system talk to each other.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which programs ask your server? In which way, and why?', placeholder: '...', rows: 4 }, { label: '2. Which three pieces of news are there? Who reads them?', placeholder: '...', rows: 4 }, { label: '3. Does the server have to speak first somewhere? How?', placeholder: '...', rows: 4 }, { label: '4. Which way do you not need?', placeholder: '...', rows: 4 }],
    checklist: ['The names of the news are in the past', 'I began with the simplest way', 'I can say when it would no longer be enough'],
    model: `<p><b>Ask:</b> page and tablet at the counter. REST, because everybody knows it.</p>
<p><b>News:</b> <code>ToolReserved</code> (email), <code>ToolReturned</code> (next person in the queue), <code>ReturnOverdue</code> (reminder).</p>
<p><b>Speak first:</b> the tablet asks every 30 seconds. That's enough for four reservations a day.</p>
<p><b>Not needed:</b> gRPC (there's only one service), GraphQL (three screens).</p>
<p><b>No longer enough:</b> if several shops share one stock.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
