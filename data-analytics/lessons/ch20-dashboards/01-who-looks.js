window.LESSONS.push({
  id: 'who-looks',
  title: 'Who looks, and why?',
  summary: 'Watching, exploring or explaining, and when a dashboard is the wrong answer.',
  sections: [
    {
      heading: 'Three kinds of looking',
      html: `
<p>Before you draw anything, find out what people do with the page:</p>
<ul><li><b>Watching</b>: "Is everything all right?" Every day, ten seconds. A few numbers, each with a comparison, no decoration. Like the instruments in a car.</li><li><b>Exploring</b>: "Where does it come from?" Now and then, twenty minutes. Filters, details, ways to go deeper. Like a workshop.</li><li><b>Explaining</b>: "This happened, and this is why." Once. Sentences, two or three charts, an order. Like a letter.</li></ul>
<p>One page can only do <b>one</b> of them well. The typical bad dashboard tries all three: 14 charts, 9 slicers, no message.</p>
`
    },
    {
      heading: 'When a dashboard is the wrong answer',
      html: `
<ul><li>The question is asked <b>once</b>: a short mail with a chart.</li><li>Nobody can say <b>which decision</b> depends on it.</li><li>One needs the <b>list</b>, not the picture: an export or a table by mail.</li><li>The numbers change <b>once a year</b>.</li><li>Something has to happen <b>at once</b> when it goes wrong: an alarm is better than a page that somebody has to look at.</li></ul>
`
    },
    {
      heading: 'The sentence before the first chart',
      html: `
<p>Write it down, and let the reader confirm it:</p>
<p><b>Who</b> looks at it <b>when</b>, to decide <b>what</b>?</p>
<p>"Omar looks at it every morning at 8, on his phone, to decide what is ordered today." After this sentence, half of all chart ideas are gone, and nobody misses them.</p>
`,
      tip: 'Ask: "What did you do the last time this number was bad?" If the answer is "nothing", the number doesn\'t belong on the page.'
    }
  ],
  exercises: [
    {
      id: 'who-looks-1',
      title: 'Watching, exploring or explaining?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Watching', 'Exploring', 'Explaining'],
      items: [
      { text: 'Six numbers on the screen in the back office', bucket: 'Watching', why: 'A glance is enough.' },
      { text: 'Ida searches for the reason why fewer people come back', bucket: 'Exploring', why: 'Filters, details, many views.' },
      { text: 'The report to the bank about 2025', bucket: 'Explaining', why: 'Written once, read from start to end.' },
      { text: 'Late parcels of today, on Omar\'s phone', bucket: 'Watching', why: 'Every day, one decision.' },
      { text: 'Which products sell together in which shop?', bucket: 'Exploring', why: 'The question changes while you look.' },
      { text: 'Why we suggest closing earlier on Tuesdays', bucket: 'Explaining', why: 'A message with evidence.' }
    ]
    },
    {
      id: 'who-looks-2',
      title: 'The wish list',
      instructions: `<p>Rosa sends a list of 23 numbers that "must all be on the dashboard". What is the best next step?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask for each one: what would you do if it were bad? Then sort', why: 'Numbers without an answer go to a second page, or nowhere. Usually, five to seven remain.' },
      { text: 'Refuse', why: 'The wish is justified, only the form isn\'t yet.' },
      { text: 'Build all 23, on two pages', why: 'Then nobody finds the three important ones.' },
      { text: 'Choose five yourself', why: 'Without asking, you will choose the wrong five.' }
    ],
      answer: 0,
      explain: 'Shortening is part of the work, but do it with the reader.'
    }
  ],
  quiz: [
    { q: 'Which page has the fewest elements?', options: ['One for watching', 'One for exploring', 'One for looking up', 'All have the same'], answer: 0, explain: 'Ten seconds have to be enough.' },
    { q: 'Rosa needs an answer to one question, once. What do you make?', options: ['A dashboard with a filter', 'A short message with one chart', 'A data model', 'A training'], answer: 1, explain: 'A page that is opened once wasn\'t worth building.' },
    { q: 'Which sentence belongs before the first chart?', options: ['"We use only blue."', '"Who looks at it when, to decide what?"', '"As many numbers as possible."', '"It must look modern."'], answer: 1, explain: 'Everything else follows from it.' }
  ],
  project:
  {
    id: 'who-looks-p',
    title: 'The order for a dashboard',
    instructions: `<p>Milo asks for "something with numbers for my shop". Ask him five questions, invent sensible answers, and write the order in one sentence.</p>`,
    kind: 'decision',
    prompts: [{ label: 'My five questions, with Milo\'s answers', placeholder: '...', rows: 4 }, { label: 'The sentence: who, when, to decide what', placeholder: '...', rows: 4 }, { label: 'What isn\'t on the page, and why', placeholder: '...', rows: 4 }],
    checklist: ['At least one question is about the last decision that was made with numbers', 'The sentence contains a person, a time and a decision', 'It is said on which device it is read', 'Something was left out, with a reason'],
    model: `<p><b>Questions.</b> 1. When would you look at it? "In the morning before opening." 2. On what? "On the tablet at the till." 3. What do you decide in the morning? "Who works in the afternoon, and what goes to the front." 4. When did a number last change something? "On the Friday before Mother's Day, we had too few people." 5. Who else reads it? "Only my deputy."</p>
<p><b>The order.</b> Milo looks at it every morning at 8:45 on the tablet, to decide how many people are needed today and which plants go to the front.</p>
<p><b>Not on it:</b> the gross profit (Milo can't change it from day to day, it belongs into the monthly talk) and the other shops.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
