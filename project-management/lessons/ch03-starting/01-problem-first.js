window.LESSONS.push({
  id: 'problem-first',
  title: 'The problem first',
  summary: 'Finding the need behind a requested solution, with questions that don\'t sound like an interrogation.',
  sections: [
    {
      heading: 'People bring solutions',
      html: `
<p>Hardly anybody comes to you with a problem. They come with a finished solution: "We need an app." "Build a café." "Buy more cash registers."</p>
<p>That is normal. Somebody has thought about it, and you now see the end of their thinking. But if you start right away, you build exactly that, even if it doesn't help. So go one step back, <b>in a friendly way</b>: what is happening today that shouldn't be? Who suffers from it, and how often?</p>
<p>Rosa says: "We need an ordering app like the big garden centres." You ask what happened last Saturday. "People stood in the queue for 25 minutes. Some left." Now you have a problem. An app may solve it. So may a second till, or a shelf with orders that were made by phone.</p>
`
    },
    {
      heading: 'Four questions that open doors',
      html: `
<ul><li><b>"What happened the last time?"</b> A real Saturday is worth more than ten opinions.</li><li><b>"Who has the problem, and how often?"</b> One loud customer or eighty silent ones?</li><li><b>"What have you tried?"</b> You learn what doesn't work, and people feel taken seriously.</li><li><b>"How would you notice that it is solved?"</b> The answer is your first measure of success.</li></ul>
<p>Go easy on "Why?". Asked three times in a row, it sounds like an accusation. "What would that give you?" asks for the same thing and sounds kinder.</p>
`
    },
    {
      heading: 'Write the problem down',
      html: `
<p>A good problem sentence says <b>who</b>, <b>what</b> and <b>what it costs</b>, and doesn't contain a solution:</p>
<p>> On Saturdays, customers on Mill Lane wait up to 25 minutes at the till. About one in ten leaves without buying. That costs us about $900 every Saturday.</p>
<p>Read it to the people concerned. If they nod, you have a start. If they say "yes, but actually...", you have saved yourself a project.</p>
`,
      tip: 'If your problem sentence contains the word "need a", there is probably a solution hiding in it.'
    }
  ],
  exercises: [
    {
      id: 'problem-first-1',
      title: 'Problem or solution?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Problem', 'Solution in disguise'],
      items: [
      { text: 'One customer in ten leaves the queue on Saturdays', bucket: 'Problem', why: '' },
      { text: 'Nobody at the till can see whether an order is ready', bucket: 'Problem', why: '' },
      { text: 'Three orders got lost in May', bucket: 'Problem', why: '' },
      { text: 'We don\'t have an app', bucket: 'Solution in disguise', why: '' },
      { text: 'The till area needs to be bigger', bucket: 'Solution in disguise', why: '' },
      { text: 'We are missing a chat helper on the website', bucket: 'Solution in disguise', why: '' }
    ],
      explain: '"We don\'t have X" is a solution with a "not" in front of it.'
    },
    {
      id: 'problem-first-2',
      title: 'The second till',
      instructions: `<p>You find out that the queue exists only on Saturdays from 10 to 13. Milo says: "A second till for three hours costs $75 per Saturday." The app would cost $60,000. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You don\'t mention it, because Rosa wants an app.', why: 'Rosa will hear about it later, and then ask why you kept quiet.' },
      { text: 'You drop the app.', why: 'The app may be good for other things, too. That isn\'t yours to decide alone.' },
      { text: 'You suggest the second till for the next Saturdays, and look at the same time what the app should give beyond that.', why: 'The pain stops at once, and the app now has to have reasons of its own.' },
      { text: 'You suggest both, so that everybody is happy.', why: 'Without looking at what the app is still needed for, that is an expensive kind of peace.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Somebody asks you for a finished solution. What do you do first?', options: ['Build it, the customer is king', 'Find out in a friendly way which problem is behind it', 'Say no', 'Suggest a better solution at once'], answer: 1, explain: 'A better solution to an unknown problem is still a guess.' },
    { q: 'Which question is best for finding out what really happens?', options: ['"Do you like the queue?"', '"Would you use an app?"', '"What happened last Saturday, when you wanted to pay?"', '"Why don\'t you have a second till?"'], answer: 2, explain: 'Ask about something that really happened. Answers about the future are mostly polite.' },
    { q: 'What belongs in a problem sentence?', options: ['Who has it, what happens, and what it costs', 'The solution and its price', 'The name of the person who is to blame', 'The date of the first meeting'], answer: 0, explain: 'If a solution slips in, the search is over before it began.' }
  ],
  project:
  {
    id: 'problem-first-p',
    title: 'Three wishes',
    instructions: `<p>Choose one of these wishes, or a real one that you have heard: "We need new uniforms", "I want a drone for the website", "Let's have a meeting every day at eight".</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The wish, word for word', placeholder: '...', rows: 4 }, { label: '2. Four questions you would ask, in the words you would really use', placeholder: '...', rows: 4 }, { label: '3. The problem that may be behind it, with who, what and what it costs', placeholder: '...', rows: 4 }, { label: '4. Two other ways to solve it, one of them almost free', placeholder: '...', rows: 4 }],
    checklist: ['My questions are open and don\'t blame anybody', 'The problem sentence contains no solution', 'I have marked what I only guess', 'One of the other ways could be tried next week'],
    model: `<p><b>Wish:</b> "Let's have a meeting every day at eight."</p>
<p><b>Questions:</b> What happened yesterday that a meeting would have prevented? Who was missing a piece of information? How do people find out today what is going on? How would you notice after two weeks that the meeting helps?</p>
<p><b>Problem (a guess, to be checked):</b> The early shift doesn't know what the late shift has left behind. Twice last week, somebody watered plants that had already been watered, and four died.</p>
<p><b>Other ways:</b> A board at the back door with three columns. Or: the late shift sends one message before going home. That could start tonight.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
