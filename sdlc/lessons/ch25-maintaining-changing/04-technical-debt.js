window.LESSONS.push({
  id: 'technical-debt',
  title: 'Technical debt',
  summary: 'Borrowed time, and what it costs per month.',
  sections: [
    {
      heading: 'Debt isn\'t dirt',
      html: `
<p>In April, Priya wrote: "The list of visits loads everything. Fine for 200, too slow from about 5,000." That was a <b>good</b> decision: the fair was coming, and they knew what they were doing. Ward Cunningham invented the picture for it: you borrow time, and pay <b>interest</b> until you've paid it back.</p>
<ul><li><b>Taken on knowingly, and written down:</b> a tool</li><li><b>Taken on knowingly, not written down:</b> a trap</li><li><b>Not noticed at all:</b> normal, you learn as you go. Write it down when you see it</li><li><b>"We don't have time for clean work":</b> not debt, but a habit</li></ul>
<p>What costs money isn't the ugly code. It's ugly code <b>that you have to change often</b>.</p>
`
    },
    {
      heading: 'The debt list',
      html: `
<p>One line per debt, in the same place as the other tickets:</p>
<p>> <b>What:</b> the list loads all visits. <b>Why back then:</b> the fair. <b>What it costs:</b> every search takes 2 seconds; Paul searches 40 times a day. <b>Getting rid of it:</b> 2 days. <b>When at the latest:</b> at 5,000 visits, around March 2028.</p>
<p>With these lines, you can talk to Rosa. She doesn't understand "We need to refactor". She understands "This costs Paul 80 seconds a day, and in March it'll be unusable. Two days would fix it."</p>
`
    },
    {
      heading: 'How to pay it back',
      html: `
<ul><li><b>On the way past:</b> you're working there anyway, take the next step along with it</li><li><b>Every month:</b> a fixed share, say one day in ten</li><li><b>As a project:</b> only for something really big, and then in slices (Lesson 25.6)</li></ul>
<p>What hardly ever works: "a month of just tidying up". Nobody sees a result, and next month it looks the same again.</p>
`,
      tip: 'Every quarter, throw out debts that haven\'t cost anything. Some corners are ugly and nobody ever goes there. That\'s all right.'
    }
  ],
  exercises: [
    {
      id: 'technical-debt-1',
      title: 'Pay back, or leave it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Pay back', 'Leave it'],
      items: [
      { text: 'Three places calculate the price, and one of them has been wrong twice already', bucket: 'Pay back', why: 'It\'ll be wrong a third time' },
      { text: 'The export for 2017 has terrible names, nobody\'s touched it since', bucket: 'Leave it', why: 'No interest' },
      { text: 'To add a country, you have to change nine files, and three countries are coming', bucket: 'Pay back', why: 'High interest, and soon' },
      { text: 'Someone would\'ve preferred another library', bucket: 'Leave it', why: 'That\'s taste, not debt' },
      { text: 'The tests take 40 minutes, so nobody runs them any more', bucket: 'Pay back', why: 'Costs everybody, every day' },
      { text: 'A page that\'ll be switched off in two months is badly built', bucket: 'Leave it', why: 'It pays itself back' }
    ]
    }
  ],
  quiz: [
    { q: 'What makes a debt expensive?', options: ['That it looks ugly', 'That you have to go there often, and it costs time each time', 'That somebody else wrote it'], answer: 1, explain: 'Ugly corners that nobody visits hardly cost anything.' },
    { q: 'How do you explain debt to the client?', options: ['With the word "refactoring"', 'Not at all', 'With what it costs: minutes per day, risks, a date'], answer: 2, explain: 'Then it can be compared with other wishes.' },
    { q: 'When\'s debt a good idea?', options: ['When you take it on knowingly, write it down, and have a reason', 'Always, it\'s quicker', 'Never'], answer: 0, explain: 'It\'s a tool, if you know the interest.' }
  ],
  project:
  {
    id: 'technical-debt-p',
    title: 'Your debt list',
    instructions: `<p>Write down five debts, honestly.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five lines: what, why back then, what does it cost, how long to get rid of it?', placeholder: '...', rows: 4 }, { label: '2. Which one costs the most per month?', placeholder: '...', rows: 4 }, { label: '3. Which one will you leave, and why?', placeholder: '...', rows: 4 }, { label: '4. How do you explain the most expensive one to somebody who doesn\'t write code?', placeholder: '...', rows: 4 }, { label: '5. When will you pay it back?', placeholder: '...', rows: 4 }],
    checklist: ['Every line has a cost, in minutes or in money', 'At least one is allowed to stay', 'One has a date'],
    model: `<ol><li>Names of tools are typed in freely, so there are three "drills". Costs 5 minutes a day.</li><li>No test for returning. It's gone wrong twice.</li><li>Colours are written in 14 places. Costs nothing.</li><li>Copying the backup by hand. 10 minutes a week, and sometimes forgotten.</li><li>Everything in one file, 900 lines. I manage.</li></ol>
<p><b>Most expensive:</b> the first. <b>I'll leave:</b> the colours.</p>
<p><b>For Ana:</b> "You search for the drill three times because it's in there under three names. In one evening, I'll make it a list to choose from."</p>
<p><b>When:</b> next Monday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
