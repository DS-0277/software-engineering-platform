window.LESSONS.push({
  id: 'portfolio',
  title: 'A portfolio',
  summary: 'Choosing projects, writing them up, public data.',
  sections: [
    {
      heading: 'What it is for',
      html: `
<p>In an application, everyone writes "SQL, Excel, Power BI". A <b>portfolio</b> shows it: two to four projects in which one can see how you think. Whoever invites you has something to talk about, and you know every number in it.</p>
<p><b>Better three good ones than twelve half ones.</b> Whoever looks has about two minutes.</p>
`
    },
    {
      heading: 'Choosing a project',
      html: `
<p>A good one has:</p>
<ul><li><b>a real question</b> that somebody could have. Not "Analysis of a dataset", but "On which days should the library open longer?"</li><li><b>data that isn't clean</b>. Everyone can do a clean table.</li><li><b>an answer with a suggestion</b>, and an honest "what I can't say"</li><li>a <b>topic that you know or love</b>: football, buses in your town, prices of bread. One can see that in the work.</li></ul>
<p>Better not: the well-known practice datasets that ten thousand others have in their portfolio as well, such as the Titanic. And never data of your employer.</p>
`
    },
    {
      heading: 'Where to find public data',
      html: `
<div class="tbl"><table><tr><th>Source</th><th>What you find there</th></tr><tr><td>Open data portals of your country or town (such as data.gov, data.europa.eu)</td><td>traffic, weather, budget, schools</td></tr><tr><td>Our World in Data, World Bank</td><td>countries compared over decades</td></tr><tr><td>Statistical offices</td><td>prices, population, work</td></tr><tr><td>Kaggle</td><td>much, of very mixed quality. Always read where it comes from</td></tr><tr><td>Your own</td><td>your electricity meter, your training, your spending</td></tr></table></div>
<p>Read the <b>licence</b>: may it be used and shown? Name the source and the date.</p>
`
    },
    {
      heading: 'What it looks like',
      html: `
<p>A page on the web is enough, and nobody has to install anything:</p>
<ul><li><b>Tableau Public</b> or a picture of your Power BI page for the dashboard</li><li><b>GitHub</b> for queries and README</li><li>a short page that connects both</li></ul>
<p>The most important thing is the text. It is where one sees whether you can explain. Ask a friend from another field: "What did I find out, and how?" If they can say it, the project is finished.</p>
`,
      tip: 'Write honestly what was difficult: "First I counted twice, since an order has several lines. I noticed it by the total." Such a sentence convinces more than three charts.'
    }
  ],
  exercises: [
    {
      id: 'portfolio-1',
      title: 'For the portfolio?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Better not'],
      items: [
      { text: 'When are the buses in your town late? Two months of public data', bucket: 'Good', why: 'A real question, raw data, near to life.' },
      { text: 'The customer list of your last employer, names deleted', bucket: 'Better not', why: 'Not yours, and not anonymous either.' },
      { text: 'Titanic: who survived?', bucket: 'Better not', why: 'Seen ten thousand times.' },
      { text: 'Your electricity use before and after the new fridge', bucket: 'Good', why: 'Small, but a real before-and-after with weather as a hidden cause.' },
      { text: 'Twelve dashboards without text', bucket: 'Better not', why: 'Nobody can see how you think.' },
      { text: 'The capstone "Why are subscribers leaving?" from Chapter 28, in your own words, marked as practice data', bucket: 'Good', why: 'Honest, and a complete story.' }
    ]
    },
    {
      id: 'portfolio-2',
      title: 'The interview',
      instructions: `<p>"Your dashboard says that late buses rise when it rains. Did you check that?" You didn't. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"It\'s only a practice project."', why: 'Then why are you showing it?' },
      { text: '"The tool worked it out."', why: 'Tools don\'t work out causes.' },
      { text: '"Of course."', why: 'The next question will be: "How?"' },
      { text: '"Not yet. I saw it in the chart. To check it, I\'d compare dry and wet days on the same weekdays."', why: 'You don\'t know everything, but you know the way.' }
    ],
      answer: 3,
      explain: 'In interviews, how you deal with gaps counts for more than having none.'
    }
  ],
  quiz: [
    { q: 'How many projects does a good portfolio have?', options: ['As many as possible', 'Two to four, well explained', 'Exactly twelve', 'None'], answer: 1, explain: 'Two minutes is all the time that is spent on it.' },
    { q: 'Which data doesn\'t belong in it?', options: ['Public data with a source', 'Your own measurements', 'Data of your employer, even without names', 'Practice data, if it is marked as such'], answer: 2, explain: 'It isn\'t yours.' },
    { q: 'What convinces most in a project?', options: ['Many colours', 'The number of tools', 'A real question, a traceable way and an honest answer', 'A long introduction'], answer: 2, explain: 'One wants to see how you think.' }
  ],
  project:
  {
    id: 'portfolio-p',
    title: 'Your first project',
    instructions: `<p>Plan a project that you'll really build after this course.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question, in one sentence', placeholder: '...', rows: 4 }, { label: 'Who could decide something with it?', placeholder: '...', rows: 4 }, { label: 'Where does the data come from? Licence?', placeholder: '...', rows: 4 }, { label: 'Which three charts will you need?', placeholder: '...', rows: 4 }, { label: 'What will be difficult?', placeholder: '...', rows: 4 }, { label: 'By when is the first version ready?', placeholder: '...', rows: 4 }],
    checklist: ['The question can be answered with data', 'The source and its licence were looked up', 'At most three charts', 'There is a date in the calendar'],
    model: `<p><b>Question:</b> At which stops does bus line 7 lose the most time?</p>
<p><b>Who:</b> the transport company, when making the timetable. And I, every morning.</p>
<p><b>Data:</b> open data portal of the town, actual and planned departure times, free to use if the source is named.</p>
<p><b>Charts:</b> delay per stop (bars), delay by time of day (line), a map.</p>
<p><b>Difficult:</b> missing trips aren't in the data, so the worst days look good. I have to count the planned trips.</p>
<p><b>First version:</b> in three weeks, on Sunday the 19th.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
