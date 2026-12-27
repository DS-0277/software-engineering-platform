window.LESSONS.push({
  id: 'buffers',
  title: 'Buffers',
  summary: 'Where to put extra time so that it\'s still there when you need it.',
  sections: [
    {
      heading: 'A reserve in every task?',
      html: `
<p>You've seen it: something is always late. So you need reserves. The usual way: everybody adds a little to their task. Mina says 8 instead of 5, the painter 6 instead of 4, and you add another two on top yourself.</p>
<p>At the end you've got a plan with a lot of air, and it still doesn't hold. Because of Parkinson, the days hidden in the tasks get used up there. Nobody shares their three spare days with the task that burns.</p>
`
    },
    {
      heading: 'One buffer for all',
      html: `
<p>The other way: <b>take the air out of the single tasks and put it at the end, together, visible to everybody.</b> Not every task will be late. One needs four extra days, another none. A common purse needs less money than ten separate ones.</p>
<p>This idea is part of the <b>critical chain</b> method, which Eliyahu Goldratt described in 1997:</p>
<ul><li>Plan the tasks tightly, about at the 50% value.</li><li>Look at the longest chain of tasks <b>including the people</b> (Mina can't do two at once).</li><li>Put a <b>project buffer</b> at the end, often about half of what you've taken out.</li><li>Put a small <b>feeding buffer</b> wherever a side path joins the main chain.</li><li>And nobody gets scolded for passing the 50% date. It's meant to happen in half of all cases!</li></ul>
`
    },
    {
      heading: 'Watching how it burns down',
      html: `
<p>The buffer is also an instrument. Compare: how much of the <b>work</b> is done, and how much of the <b>buffer</b> is used?</p>
<ul><li>50% of the work, 30% of the buffer: good.</li><li>50% of the work, 55% of the buffer: keep an eye on it, plan what you would do.</li><li>50% of the work, 90% of the buffer: act now.</li></ul>
<p>That's a better warning than "task 14 is two days late", because it shows whether it matters.</p>
`,
      tip: 'Call it by its name in the plan: "Buffer, 8 days". Somebody will want to delete it. Then show the hill from Lesson 8.2 and say what the chance is without it.'
    }
  ],
  exercises: [
    {
      id: 'buffers-1',
      title: 'Green, yellow or red?',
      instructions: `<p>The buffer has 10 days.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Everything fine', 'Keep an eye on it', 'Act now'],
      items: [
      { text: '60% of the work done, 3 days of buffer used', bucket: 'Everything fine', why: '' },
      { text: '20% of the work done, nothing used', bucket: 'Everything fine', why: '' },
      { text: '50% of the work done, 5 days used', bucket: 'Keep an eye on it', why: '' },
      { text: '70% of the work done, 7 days used', bucket: 'Keep an eye on it', why: '' },
      { text: '30% of the work done, 8 days used', bucket: 'Act now', why: '' },
      { text: '80% of the work done, buffer used up', bucket: 'Act now', why: '' }
    ]
    },
    {
      id: 'buffers-2',
      title: '"What\'s that?"',
      instructions: `<p>Rosa points at the last bar in the plan: "Buffer, 8 days. So you could be ready eight days earlier?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"That\'s only a formality."', why: 'Then she will take it as a formality too.' },
      { text: '"With luck, yes. With it, we make it in 80 of 100 cases, without it in about 40. Which risk do you want to take?"', why: 'The buffer is no comfort for you. It\'s the price of certainty for her.' },
      { text: 'You rename it "Final work".', why: 'Hidden reserves cost trust as soon as they are found.' },
      { text: '"Yes, if you want, we\'ll take it out."', why: 'Then you\'ve sold it, and got nothing for it.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why does a common buffer at the end work better than air in every task?', options: ['Because it\'s larger', 'Because it helps wherever it\'s needed, and doesn\'t get used up unnoticed', 'Because nobody sees it', 'Because the tasks are done faster'], answer: 1, explain: 'Not all of the tasks are late. That\'s why together you need less.' },
    { q: '30% of the work is done, 80% of the buffer is used. What do you do?', options: ['Wait, a buffer is there to be used', 'Act now: at this speed it won\'t last', 'Extend the buffer without telling anybody', 'Delete the buffer'], answer: 1, explain: 'Compare the share of work with the share of buffer.' },
    { q: 'In a critical chain, what counts besides the links between tasks?', options: ['The cost', 'The people: one person can\'t do two tasks at once', 'The weather', 'The order of the letters'], answer: 1, explain: 'Critical path plus people makes critical chain.' }
  ],
  project:
  {
    id: 'buffers-p',
    title: 'Collect the air',
    instructions: `<p>Take a plan of yours with five to ten tasks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For each task: how much air is hidden in it?', placeholder: '...', rows: 4 }, { label: '2. The plan without air, plus a buffer of about half of it at the end', placeholder: '...', rows: 4 }, { label: '3. How much shorter is it? How much safer?', placeholder: '...', rows: 4 }, { label: '4. How do you explain to the people that they may exceed the short times?', placeholder: '...', rows: 4 }],
    checklist: ['The buffer is visible and has a name', 'Nobody is punished for passing a 50% date', 'There is a rule for when you act'],
    model: `<p><b>Tasks with air:</b> texts 8 (honest 5), photos 4 (3), design 9 (6), check 4 (2), print 6 (6). Together 31, air 9.</p>
<p><b>New:</b> 22 days + buffer 5 = 27 instead of 31.</p>
<p><b>Safer?</b> Yes: before, the air of the photos never helped the design. Now it does.</p>
<p><b>To the people:</b> "These are times that hold in half of all cases. If you need longer, it's no mistake, it comes out of the buffer. Just tell me as soon as you see it."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
