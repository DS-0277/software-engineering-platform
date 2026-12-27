window.LESSONS.push({
  id: 'when-measures-go-bad',
  title: 'When measures go bad',
  summary: 'Targets that change behaviour.',
  sections: [
    {
      heading: 'Goodhart\'s law',
      html: `
<p>> "When a measure becomes a target, it ceases to be a good measure."</p>
<p>That's how Marilyn Strathern put a thought of the economist Charles Goodhart's in 1997. Examples:</p>
<ul><li>Reward the number of bugs found: suddenly there are a lot of bugs, including "font a bit small".</li><li>Reward the number of bugs closed: they're closed. Not solved, closed.</li><li>Reward points: the points go up.</li><li>Reward calls per hour: after two minutes, people hang up.</li></ul>
<p>People aren't bad. They do what's being counted. Every measure is an answer to the question "What matters here?"</p>
`
    },
    {
      heading: 'How to protect yourself',
      html: `
<ol><li><b>Measure the result, not the activity.</b> Orders, not functions.</li><li><b>Pairs:</b> next to every number put its opposite. Speed <i>and</i> mistakes. Costs <i>and</i> satisfaction.</li><li><b>The team owns its numbers.</b> What you use for yourself, you don't falsify.</li><li><b>No reward attached to it.</b> Ask instead of grading.</li><li><b>Throw away</b> what hasn't led to a decision for three months.</li></ol>
`,
      tip: 'Before you introduce a number, play a round of "How would I cheat?" with the team. Five minutes, lots of laughter, and afterwards you\'ll know which second number you need beside it.'
    }
  ],
  exercises: [
    {
      id: 'when-measures-go-bad-1',
      title: 'Activity or result?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Result', 'Activity'],
      items: [
      { text: 'Customers who order a second time', bucket: 'Result', why: '' },
      { text: 'Calls because of a wrong price', bucket: 'Result', why: '' },
      { text: 'Minutes until a customer has found a plant', bucket: 'Result', why: '' },
      { text: 'Points per sprint', bucket: 'Activity', why: '' },
      { text: 'Lines of code', bucket: 'Activity', why: '' },
      { text: 'Number of meetings held', bucket: 'Activity', why: '' }
    ]
    },
    {
      id: 'when-measures-go-bad-2',
      title: 'A second number',
      instructions: `<p>The shop wants to measure how quickly customers are served. Which second number belongs beside it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'How many come back with the wrong plant.', why: 'That protects against serving people quickly and badly.' },
      { text: 'The number of customers.', why: 'Good to know, but it doesn\'t protect anything.' },
      { text: 'None, one is enough.', why: 'Then after two minutes everybody\'s out of the door, whether they\'ve got their plant or not.' },
      { text: 'The time of the slowest customer.', why: 'More of the same.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does Goodhart\'s law say?', options: ['What gets measured gets done', 'When a measure becomes a target, it stops being a good measure', 'Never measure anything', 'Large numbers are more accurate'], answer: 1, explain: 'People do what\'s being counted.' },
    { q: '"Close 20 tickets per week, then there\'s a bonus." What will probably happen?', options: ['Customers become happier', 'Tickets are split up and closed without being solved', 'Fewer tickets come in', 'Nothing'], answer: 1, explain: 'The number is reached, the purpose isn\'t.' },
    { q: 'Which pair is good?', options: ['Points and hours', 'Speed and error rate', 'Costs and expenses', 'Meetings and participants'], answer: 1, explain: 'One keeps an eye on the other.' }
  ],
  project:
  {
    id: 'when-measures-go-bad-p',
    title: 'Cheat your own number',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A number that you\'re measured by, or that you measure others by', placeholder: '...', rows: 4 }, { label: '2. Three ways to make it better without anything getting better', placeholder: '...', rows: 4 }, { label: '3. Which of them is already happening?', placeholder: '...', rows: 4 }, { label: '4. Which second number would you put beside it? Or which result instead?', placeholder: '...', rows: 4 }],
    checklist: ['My tricks would really work', 'I was honest with question 3', 'My second number would show up the trick'],
    model: `<p><b>Number:</b> steps per day on my watch, goal 10,000.</p>
<p><b>Tricks:</b> shake my arm while watching television. Walk up and down in the hall at 23:40. Give the watch to the dog.</p>
<p><b>Happening:</b> the hall. Three times last week.</p>
<p><b>Second number:</b> how often I was out of breath. Or the result: can I get up to the fourth floor without a break? That can't be cheated in the hall.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
