window.LESSONS.push({
  id: 'test-with-people',
  title: 'Testing with people',
  summary: 'Five-second test, tasks, tracking use, retiring old pages.',
  sections: [
    {
      heading: 'You are the worst tester',
      html: `
<p>You know where everything is. You know what the numbers mean. So you can't see what others don't understand. Three tests, all of them cheap:</p>
<p><b>1. Five seconds.</b> Show the page for five seconds, close it. "What was it about? What was the most important number?" If the answers are wrong, the layout is wrong.</p>
<p><b>2. Tasks.</b> "Which shop had the most returns in May?" Then <b>be silent</b> and watch. Don't help. Where does the mouse search? Where do they stop?</p>
<p><b>3. Think aloud.</b> "Say what you are thinking." You will hear sentences such as "Is that with or without tax?". Each one is a gap on the page.</p>
<p>Five people are enough to find most of the problems. After the third, you will see the same things again.</p>
`
    },
    {
      heading: 'After publishing',
      html: `
<ul><li><b>Look at the usage.</b> Power BI, Tableau and others count who opens which page how often. Which page has nobody opened for three months?</li><li><b>Ask.</b> After four weeks: "What have you decided with it?"</li><li><b>Give it an owner.</b> On each page a name: whom do I ask if a number looks strange?</li><li><b>Retire.</b> Old pages confuse people and cost time. Announce it, wait two weeks, switch it off, keep a copy. Almost nobody will complain.</li></ul>
`,
      tip: 'Ask "What do you see?" and not "Do you like it?" To the second question, everybody politely says yes.'
    }
  ],
  exercises: [
    {
      id: 'test-with-people-1',
      title: 'Milo searches',
      instructions: `<p>In the test, Milo looks for the sales of May. He clicks on the title, then on a chart, then on the logo. The slicer for the month is at the bottom right. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write a manual', why: 'Nobody reads it. The page must explain itself.' },
      { text: 'Say: "At the bottom right!"', why: 'Then you have helped Milo and learned nothing.' },
      { text: 'Be silent, write it down, and afterwards move the slicer to the top', why: 'If one person searches there, others will too.' },
      { text: 'Explain to him how slicers work', why: 'Milo isn\'t the problem.' }
    ],
      answer: 2,
      explain: 'Whatever has to be explained in the test has to be changed on the page.'
    },
    {
      id: 'test-with-people-2',
      title: 'What do you do with this page?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Keep', 'Ask first', 'Retire'],
      items: [
      { text: '40 views a week, by five different people', bucket: 'Keep', why: 'Is used.' },
      { text: '2 views a month, always by Rosa on the last day', bucket: 'Ask first', why: 'Rare, but perhaps important for closing the month.' },
      { text: 'No views for five months, the owner has left the company', bucket: 'Retire', why: 'Announce, wait, switch off, keep a copy.' },
      { text: 'Every morning by Omar at 8:02', bucket: 'Keep', why: 'A tool of his work.' },
      { text: '"Sales_final_v3_copy", there is a newer page with the same content', bucket: 'Retire', why: 'Two truths are worse than one.' },
      { text: 'Many views, but only by you yourself', bucket: 'Ask first', why: 'Does it help anybody, or are you just checking whether it works?' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you do if somebody can\'t find something in the test?', options: ['Help at once', 'Be silent, watch and write it down', 'Stop the test', 'Say who made the page'], answer: 1, explain: 'The searching is what you wanted to see.' },
    { q: 'How many people do you need for the first round?', options: ['About five', 'At least 100', 'One is enough', 'The whole company'], answer: 0, explain: 'Most problems appear with the first five.' },
    { q: 'A page wasn\'t opened for five months. What is the right way?', options: ['Delete it at once', 'Announce it, wait, switch it off, and keep a copy', 'Leave it forever', 'Copy it'], answer: 1, explain: 'So nobody loses anything, and the list stays short.' }
  ],
  project:
  {
    id: 'test-with-people-p',
    title: 'A test plan',
    instructions: `<p>You have built the dashboard for Rosa. Plan a test with three people for tomorrow.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Whom do I ask, and why them?', placeholder: '...', rows: 4 }, { label: 'The five-second question', placeholder: '...', rows: 4 }, { label: 'Three tasks', placeholder: '...', rows: 4 }, { label: 'What I write down', placeholder: '...', rows: 4 }],
    checklist: ['Not only people who know the data well', 'The tasks have a clear answer that can be checked', 'No task contains the word that stands on the button', 'It is planned to stay silent'],
    model: `<p><b>Whom.</b> Rosa (she will use it), Milo (looks at numbers rarely) and Tess (finds every mistake).</p>
<p><b>Five seconds.</b> "What was the most important thing on the page?"</p>
<p><b>Tasks.</b> 1. "How was last month, compared with the year before?" 2. "Which shop would you call today?" 3. "Something was sold especially often in Online. What?" I avoid the words "filter" and "detail page".</p>
<p><b>I write down:</b> seconds until the answer, right or wrong, the first click, and every sentence that ends with a question mark. I say at the beginning: "We are testing the page, not you. I will be silent."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
