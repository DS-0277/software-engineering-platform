window.LESSONS.push({
  id: 'business-case',
  title: 'The business case',
  summary: 'Why this, why now, and what happens if we do nothing: on one page.',
  sections: [
    {
      heading: 'A page that has to convince',
      html: `
<p>Rosa has $90,000. With it she could build a café, buy a second delivery van, or leave it in the bank. The <b>business case</b> helps to choose. It isn't an advertisement for your project. It is an honest comparison, and it may end with "better not".</p>
<p>It answers five questions:</p>
<ol><li><b>What is the problem or the chance?</b> One sentence, with a number.</li><li><b>Which ways are there?</b> At least three, and one of them is <b>"do nothing"</b>.</li><li><b>What does each one bring, and what does it cost?</b> Over several years, including the running costs.</li><li><b>What could go wrong?</b> The two or three things that would turn the sum around.</li><li><b>What do you recommend, and what do you need now?</b></li></ol>
`
    },
    {
      heading: 'Doing nothing is an option too',
      html: `
<p>"Do nothing" sounds lazy, but it is the most important line. It has a price as well: the queue goes on costing $900 per Saturday. If that price is small, perhaps you really should do nothing. If it is large, it is your best argument.</p>
`
    },
    {
      heading: 'The costs that people forget',
      html: `
<p>A café doesn't only cost the building. Every month there are two people's wages, electricity, milk that turns sour, and repairs. An app needs somebody who fixes it when the phones get a new version. Put these in. If you leave them out, somebody will find them later, and then nobody believes the rest of the page either.</p>
`,
      tip: 'Give the page to the person who likes your idea least, before you give it to the one who decides. Their questions are free help.'
    }
  ],
  exercises: [
    {
      id: 'business-case-1',
      title: 'A friendly number',
      instructions: `<p>Tess finds a mistake: you forgot the milk and the coffee, $1,200 a month. The sum now looks much worse. Rosa already likes the café. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Correct the number, show the new result, and say what changes.', why: 'It hurts for a moment. Afterwards, your other numbers are worth more.' },
      { text: 'Mention it in a footnote.', why: 'The people who need it most won\'t read it there.' },
      { text: 'Leave it out, Rosa has decided anyway.', why: 'In the autumn it will show up in the books, with your name next to it.' },
      { text: 'Raise the expected sales by $1,200, then it fits again.', why: 'Now there are two wrong numbers.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why does "do nothing" belong in every business case?', options: ['To make the other options look better', 'Because it is a real option with a price of its own', 'Because the rules demand it', 'To save work'], answer: 1, explain: 'Sometimes it even wins. Then the page has saved you a project.' },
    { q: 'Which cost is most often forgotten?', options: ['The price of the building', 'What it costs every month after the opening', 'The party at the end', 'The project manager'], answer: 1, explain: 'A cheap thing with high running costs can be the most expensive choice.' },
    { q: 'What is a business case for?', options: ['To convince the boss of your idea', 'To compare the ways honestly, so that somebody can decide', 'To describe all tasks', 'To set the date'], answer: 1, explain: 'If it can only end in "yes", it is an advertisement.' }
  ],
  project:
  {
    id: 'business-case-p',
    title: 'The second case',
    instructions: `<p>Now for the ordering app. Use what you know from Lesson 3.1: the queue exists on Saturdays from 10 to 13, about one customer in ten leaves, that costs $900 per Saturday. The app costs $60,000 and $800 a month. A second till costs $75 per Saturday.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Why?', placeholder: '...', rows: 4 }, { label: '2. Three ways, one of them "do nothing"', placeholder: '...', rows: 4 }, { label: '3. What do the ways cost and bring in one year?', placeholder: '...', rows: 4 }, { label: '4. What could the app do that the second till can\'t?', placeholder: '...', rows: 4 }, { label: '5. Your honest recommendation', placeholder: '...', rows: 4 }],
    checklist: ['"Do nothing" has a price in my case', 'The running costs are in there', 'I didn\'t bend the numbers towards the app', 'I say what I don\'t know'],
    model: `<p><b>Why?</b> On Saturdays one customer in ten leaves the queue. That costs about $900 each time, or $46,800 a year.</p>
<p><b>Ways:</b> do nothing ($46,800 lost per year), a second till for three hours ($3,900 per year), the app ($60,000 once, $9,600 per year).</p>
<p><b>One year:</b> For the queue alone, the second till wins clearly.</p>
<p><b>What only the app can do:</b> orders in the evening, orders for all three shops, messages when something is back in stock. How much that brings, nobody knows yet.</p>
<p><b>Recommendation:</b> Start the second till this Saturday. For the app, a small test for $8,000: one shop, 20 plants, ten weeks. Then we decide about the rest with real numbers.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
