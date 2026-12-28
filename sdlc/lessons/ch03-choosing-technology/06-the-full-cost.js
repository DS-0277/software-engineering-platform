window.LESSONS.push({
  id: 'the-full-cost',
  title: 'The full cost',
  summary: 'Licences, hosting, people, training and leaving.',
  sections: [
    {
      heading: 'The price on the page is the smallest part',
      html: `
<p>"It's free!" "Only $20 a month!" The price of a tool is easy to find. The cost is something else. Work it out over <b>five years</b>, not for the first month:</p>
<ul><li><b>Getting in:</b> learning, setting up, moving the old data</li><li><b>Paying:</b> licences, hosting, every user, every gigabyte</li><li><b>Looking after it:</b> updates, faults, night duty</li><li><b>Growing:</b> what does it cost with ten times as much?</li><li><b>Getting out:</b> moving the data, building again, a notice period</li></ul>
<p>In small teams the largest part is nearly always <b>people's time</b>. A server for $15 a month that needs six hours of care every month costs several hundred.</p>
`
    },
    {
      heading: 'Prices that grow with you',
      html: `
<p>Look at <b>what</b> you pay for: per user, per call, per gigabyte, per server. A price per call is wonderful with 100 calls a day and painful with ten million. A price per user is fine for five colleagues and impossible for 40,000 customers.</p>
<p>Ask two questions: "What does it cost if we're successful?" and "Can the bill explode in one night, and can we set a limit?"</p>
`,
      tip: 'Set an alarm for the bill on the first day. "Tell me when it\'s more than $200" takes two minutes, and some teams have paid thousands for not doing it.'
    }
  ],
  exercises: [
    {
      id: 'the-full-cost-1',
      title: 'Which part of the cost is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Getting in', 'Paying', 'Looking after it', 'Getting out'],
      items: [
      { text: 'Two weeks in which everybody is slower', bucket: 'Getting in', why: 'Learning is a cost.' },
      { text: '$0.04 for every photo that is checked', bucket: 'Paying', why: 'It grows with every customer.' },
      { text: 'Four hours for the update every quarter', bucket: 'Looking after it', why: 'Time is money.' },
      { text: 'Three years of data must be turned into another form', bucket: 'Getting out', why: 'Nobody thinks of it at the start.' },
      { text: 'Moving the old address list over', bucket: 'Getting in', why: 'Before the first use.' },
      { text: 'Somebody has the telephone at night', bucket: 'Looking after it', why: 'Also when nothing happens.' }
    ]
    },
    {
      id: 'the-full-cost-2',
      title: 'Free for small teams',
      instructions: `<p>A tool is free for up to 5 users. You're four. From the sixth person on, it costs $49 per person and month. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave it. Nothing with a price is allowed in.', why: 'Perhaps it\'s still the cheapest.' },
      { text: 'Work it out for the team you expect in two years, and check how you\'d get your data out again.', why: 'Then you decide with open eyes.' },
      { text: 'Share one account.', why: 'That breaks the rules, and nobody knows who did what.' },
      { text: 'Take it. Free is free.', why: 'And next year?' }
    ],
      answer: 1,
      explain: 'The first level is free so that you come in. That\'s fair. Just look at the second level before.'
    }
  ],
  quiz: [
    { q: 'Over which time should you work out the cost?', options: ['For the first month', 'For several years, for example five', 'Only until the launch'], answer: 1, explain: 'Getting in and getting out only show in the long run.' },
    { q: 'What is usually the largest cost for a small team?', options: ['Licences', 'People\'s time', 'Electricity'], answer: 1, explain: 'Six hours of care a month cost more than most servers.' },
    { q: '"Per call" is cheap today. Which question do you ask?', options: ['What does it cost with a hundred times as many calls, and can we set a limit?', 'Is the company nice?', 'Can we pay in cash?'], answer: 0, explain: 'Success shouldn\'t be the thing that ruins you.' }
  ],
  project:
  {
    id: 'the-full-cost-p',
    title: 'A bill for five years',
    instructions: `<p>Take a tool or service that you use or would like to use. Work out five years.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Getting in: hours and money', placeholder: '...', rows: 4 }, { label: '2. Paying: today, and with five times as much use', placeholder: '...', rows: 4 }, { label: '3. Looking after it: hours a month', placeholder: '...', rows: 4 }, { label: '4. Getting out: what would you have to do?', placeholder: '...', rows: 4 }, { label: '5. Which part is the largest? Did you expect it?', placeholder: '...', rows: 4 }],
    checklist: ['Hours are turned into money', 'There\'s a number for "five times as much"', 'Getting out is in it'],
    model: `<p><b>A photo store for the clinic.</b> Getting in: 2 days, $1,280.</p>
<p><b>Paying:</b> $4 a month today, about $20 with five times as many photos.</p>
<p><b>Looking after it:</b> almost nothing, half an hour a month, $2,400 in five years.</p>
<p><b>Getting out:</b> copy the files, change one part of the code: 2 days.</p>
<p><b>The largest part:</b> our own time, not the storage. I'd have guessed the opposite.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
