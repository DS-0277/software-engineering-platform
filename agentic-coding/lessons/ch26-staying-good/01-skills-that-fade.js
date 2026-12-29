window.LESSONS.push({
  id: 'skills-that-fade',
  title: 'Skills that fade',
  summary: 'What to keep doing by hand.',
  sections: [
    {
      heading: 'Whoever always takes the car',
      html: `
<p>Nobody forgets how to walk. But climbing the fifth floor gets harder if you always take the lift. It's similar with programming: <b>what you no longer do, you get worse at,</b> without noticing. You notice it on the day the network's down, or when the agent's wrong and you're supposed to see it.</p>
<p>Not everything has to be kept. Hardly anybody can sort by hand on paper any more, and nobody misses it. The question is: <b>which abilities do you need to judge the agent?</b></p>
<div class="tbl"><table><tr><th>Keep it fit</th><th>Why</th></tr><tr><td>Reading code</td><td>you do it all day long</td></tr><tr><td>Finding faults, step by step</td><td>the agent gets stuck there most often</td></tr><tr><td>Cutting a problem into parts</td><td>nobody does that for you</td></tr><tr><td>Designing data and interfaces</td><td>expensive to change</td></tr><tr><td>Explaining in simple words</td><td>briefs, reviews, people</td></tr></table></div>
<div class="tbl"><table><tr><th>May get rusty</th><th>Why</th></tr><tr><td>Remembering the order of parameters</td><td>can be looked up in a second</td></tr><tr><td>Set-up files by heart</td><td>the agent knows them</td></tr><tr><td>Typing fast</td><td>no longer the narrow place</td></tr></table></div>
`
    },
    {
      heading: 'Little and often',
      html: `
<p>You don't need a training camp. <b>Half an hour a week</b> without an agent: a fault, a small function, a design on paper. Same day, same time. Afterwards, you can compare your solution with the agent's one. It's surprising how often there's something to learn from it, on both sides.</p>
`
    }
  ],
  exercises: [
    {
      id: 'skills-that-fade-1',
      title: 'Without an agent, please',
      instructions: `<p>Half an hour by hand. <code>busiest()</code> gets orders and returns the hour with the most orders. With a tie, the earlier one; with no orders, <code>null</code>. Don't let anybody help you!</p>`,
      kind: 'code',
      files: {
      'busiest.js': `// orders: [{ id, hour }], hour is a whole number from 0 to 23
function busiest(orders) {
  // your turn
}`
    },
      goals: [
      { t: 'A clear winner', js: `return busiest([{ id: 1, hour: 9 }, { id: 2, hour: 17 }, { id: 3, hour: 17 }]) === 17;` },
      { t: 'With a tie, the earlier hour, whatever the order', js: `return busiest([{ id: 1, hour: 18 }, { id: 2, hour: 8 }]) === 8 && busiest([{ id: 1, hour: 8 }, { id: 2, hour: 18 }]) === 8 && busiest([{ id: 1, hour: 10 }, { id: 2, hour: 9 }]) === 9;` },
      { t: 'No orders: null. And midnight counts, too', js: `return busiest([]) === null && busiest([{ id: 1, hour: 0 }]) === 0;` }
    ],
      done: 'How did it feel? If you had to think about it for a long time: wonderful, that was the training.',
      hint: 'Count per hour first, then look for the largest number. Go from 0 to 23, then the earlier one wins by itself.',
      solution: `=== busiest.js
// orders: [{ id, hour }], hour is a whole number from 0 to 23
function busiest(orders) {
  const count = Array(24).fill(0);
  for (const o of orders) count[o.hour]++;
  let best = null;
  for (let h = 0; h < 24; h++) {
    if (count[h] > (best === null ? 0 : count[best])) best = h;
  }
  return best;
}`
    }
  ],
  quiz: [
    { q: 'Which abilities should you keep fit most of all?', options: ['Everything you\'ve ever learned', 'Those you need to judge the agent\'s work', 'Typing fast'], answer: 1, explain: 'Reading, finding faults, cutting up, designing, explaining.' },
    { q: 'How do you best keep in shape?', options: ['Half an hour a week, without an agent, at a fixed time', 'Once a year, a week-long course', 'Never use an agent again'], answer: 0, explain: 'Little and often.' },
    { q: 'How do you notice that an ability is fading?', options: ['You get a message', 'Your colleagues get faster', 'Often only when you need it. So check on purpose'], answer: 2, explain: 'Fading happens quietly.' }
  ],
  project:
  {
    id: 'skills-that-fade-p',
    title: 'Your half hour',
    instructions: `<p>Plan it like sport.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which ability has got rusty? How did you notice?', placeholder: '...', rows: 4 }, { label: '2. Which one do you need to judge agents?', placeholder: '...', rows: 4 }, { label: '3. When\'s your half hour?', placeholder: '...', rows: 4 }, { label: '4. The first four exercises', placeholder: '...', rows: 4 }, { label: '5. What may calmly get rusty?', placeholder: '...', rows: 4 }],
    checklist: ['It\'s in the calendar as a repeating appointment', 'The first exercise is already done'],
    model: `<p><b>Rusty:</b> SQL with several tables. I'd waved through a wrong query.</p>
<p><b>Need:</b> reading code, SQL, looking for faults.</p>
<p><b>When:</b> Wednesday, 8:30, before I open anything else.</p>
<p><b>First four:</b> a JOIN on paper, a fault from the list, a function with edges, a design for the archive.</p>
<p><b>May go:</b> regular expressions by heart.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
