window.LESSONS.push({
  id: 'idea-to-retirement',
  title: 'From idea to retirement',
  summary: 'Why writing code is only one part of a product\'s life.',
  sections: [
    {
      heading: 'Software has a life',
      html: `
<p>You open an app, tap a button, and something happens. Somebody wrote code for that. But the code is only the part you can see best.</p>
<p>Before the code, somebody asked what people need. Somebody drew screens and decided where the data should live. After the code, somebody tested it, put it online, answered the phone when it broke, and updated it when a new phone came out. And one day, somebody will switch it off and make sure that nobody loses their photos.</p>
<p>This whole way, from the first idea to the last day, is called the <b>software development life cycle</b>, or <b>SDLC</b>.</p>
`
    },
    {
      heading: 'Where the time goes',
      html: `
<p>A product that lives for ten years spends only a few months being built the first time. After that, people change it, repair it and help its users for years. That is why the last phase, maintenance, is usually the longest and often the most expensive one.</p>
<p>This changes how you judge a decision. "It's quick to write" counts for a few weeks. "It's easy to understand and to change" counts for ten years.</p>
<p>Developers don't write new code all day either. They read, ask, plan, review and look for mistakes. That isn't wasted time. It's the job.</p>
`
    },
    {
      heading: 'What a life cycle gives you',
      html: `
<p>A life cycle is not a pile of paper. It answers five simple questions that every team has:</p>
<ul><li>What do we do next?</li><li>What must be ready before we go on?</li><li>Who decides?</li><li>How do we know that it works?</li><li>What happens after the launch?</li></ul>
<p>A team without answers still has a life cycle. It just finds out about it by accident.</p>
`,
      tip: 'When somebody says "it\'s nearly finished, the code is written", ask kindly: "And who tests it, who puts it online, and who answers when it breaks?"'
    }
  ],
  exercises: [
    {
      id: 'idea-to-retirement-1',
      title: 'Before, during or after?',
      instructions: `<p>Plant Clinic lets people send a photo of a sick plant. Put each piece of work where it mostly belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Before the code', 'While coding', 'After the launch'],
      items: [
      { text: 'Ask plant owners what they do today when a plant is ill', bucket: 'Before the code', why: 'You need to know the problem before you solve it.' },
      { text: 'Decide that photos are deleted after one year', bucket: 'Before the code', why: 'It changes how you store them, so decide it early.' },
      { text: 'Write the function that makes a photo smaller', bucket: 'While coding', why: 'This is building.' },
      { text: 'Read a colleague\'s change and ask a question', bucket: 'While coding', why: 'Reviews happen while the code grows.' },
      { text: 'Answer a customer whose photo doesn\'t load', bucket: 'After the launch', why: 'Support is part of the life of the product.' },
      { text: 'Replace a package that is no longer looked after', bucket: 'After the launch', why: 'Maintenance never stops.' }
    ]
    },
    {
      id: 'idea-to-retirement-2',
      title: 'The proud beginner',
      instructions: `<p>Jonas says: "I wrote the booking page in two days. So the booking feature takes two days." What is the best answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'He should write faster.', why: 'Writing isn\'t the slow part here.' },
      { text: 'Features should not be estimated.', why: 'People need some idea of when it will be there. It should be an honest one.' },
      { text: 'He is right. The rest is somebody else\'s problem.', why: 'It is the same product, and the same customer waits for it.' },
      { text: 'Two days is the coding. Agreeing on the rules, testing, releasing and supporting it are part of the feature too.', why: 'Exactly. An honest estimate covers the whole way.' }
    ],
      answer: 3,
      explain: 'Count the whole way of a feature, from the question to the first happy customer.'
    }
  ],
  quiz: [
    { q: 'What does the software development life cycle cover?', options: ['Only the time in which code is written', 'Everything until the launch', 'The whole life of a product, from the first idea to the day it is switched off', 'Only the meetings'], answer: 2, explain: 'The launch is somewhere near the beginning, not at the end.' },
    { q: 'Which phase usually lasts longest?', options: ['Design', 'Testing', 'Maintenance', 'Analysis'], answer: 2, explain: 'A product is built once and then changed and looked after for years.' },
    { q: 'Why is "easy to change" often worth more than "quick to write"?', options: ['Because the code is written once, but read and changed for years', 'Because slow code is safer', 'Because customers read the code'], answer: 0, explain: 'The first version is a small part of the total work.' }
  ],
  project:
  {
    id: 'idea-to-retirement-p',
    title: 'The life of an app you know',
    instructions: `<p>Choose an app on your phone. Write down what probably happened in its life, also in the parts that you never see.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which app, and which problem does it solve?', placeholder: '...', rows: 4 }, { label: '2. What did somebody have to find out before the first line of code?', placeholder: '...', rows: 4 }, { label: '3. What happens in the year after the launch? Name three pieces of work', placeholder: '...', rows: 4 }, { label: '4. How could this app end one day, and what should happen to people\'s data?', placeholder: '...', rows: 4 }],
    checklist: ['I named work that isn\'t coding', 'I thought about the years after the launch', 'The end is in it too'],
    model: `<p><b>The app:</b> a bus timetable app. It tells people when the next bus really comes.</p>
<p><b>Before the code:</b> Where does the live data come from, and may we use it? How do people wait at a stop: one hand, bright sun, bad signal?</p>
<p><b>The year after:</b> new timetables twice a year, a new phone system in autumn, and hundreds of messages about one bus stop with the wrong name.</p>
<p><b>The end:</b> the city offers its own app. We tell people three months before, let them take their saved stops with them, and then delete the accounts.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
