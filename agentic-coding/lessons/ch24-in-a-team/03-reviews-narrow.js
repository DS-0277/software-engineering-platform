window.LESSONS.push({
  id: 'reviews-narrow',
  title: 'Reviews as the narrow place',
  summary: 'More code, the same number of eyes.',
  sections: [
    {
      heading: 'Where it piles up now',
      html: `
<p>In the past, writing was slow and reviewing was fast enough. Now, four agents write in one morning what used to take a week. The team has <b>the same number of eyes</b> as before.</p>
<p>A company that measures development work compared teams with little and with much use of AI in 2026 (22,000 developers). With much use: a third more tasks finished per person, but pull requests half as big again, waiting for the first review <b>more than twice as long</b>, and nearly a third more merges <b>without any review</b>. Also: about half as many bugs again. (It sells tools for exactly this, and a comparison isn't an experiment. But many teams recognise themselves in it.)</p>
`
    },
    {
      heading: 'The rule of the narrow place',
      html: `
<p>A chain only gives as much as its narrowest point. More in front of it only makes the pile bigger. Four things help, in this order:</p>
<ol><li><b>Smaller pull requests.</b> 100 lines get read, 1,000 get waved through (Lesson 10.6)</li><li><b>Machines first.</b> Tests, types, formatter and a review agent, before a person looks (Lesson 10.5)</li><li><b>Start less.</b> An agreed limit: whoever has two pull requests waiting reviews before starting something new</li><li><b>By risk.</b> Text on the start page: one glance. Money and access: two people</li></ol>
<p>What doesn't help: "Everybody has to review faster." Then they read less.</p>
`
    }
  ],
  exercises: [
    {
      id: 'reviews-narrow-1',
      title: 'Unblock the review column',
      instructions: `<p>Seven pull requests are waiting, and three people are starting new things. Set limits, finish first, and put what matters most at the top.</p>`,
      kind: 'board',
      cards: `P-1 | New colours for the calendar | story | 2 | Review | Ana | text=Waiting for 2 days
P-2 | Fix: Bea's list is empty | bug | 1 | Review | Bo | text=Waiting for 4 days. Bea has called twice
P-3 | Move the helpers for dates | task | 2 | Review | Cleo | text=Waiting for 6 days
P-4 | Second market: its own closing time | story | 3 | Review | Ana | text=Waiting for 1 day
P-5 | Statistics for Mara | story | 5 | Writing | Bo |
P-6 | Dark colours | story | 3 | Writing | Cleo |
P-7 | Search | story | 3 | Ready | |`,
      columns: 'Ready | Writing | Review | Merged', can: ['move', 'order', 'limits'], view: 'board',
      goals: [
      { t: 'A limit for Writing and for Review', f: function (s, h) { return (h.limit('Writing') > 0 && h.limit('Writing') <= 2 && h.limit('Review') > 0 && h.limit('Review') <= 4); } },
      { t: 'Bea\'s fault is at the very top of the reviews, or already merged', f: function (s, h) { return (h.in('Merged').includes('P-2') || h.in('Review')[0] === 'P-2'); } },
      { t: 'At least two reviews are finished, and nothing new was started', f: function (s, h) { return (h.in('Merged').length >= 2 && h.in('Ready').includes('P-7')); } }
    ],
      done: 'The most important sentence in this lesson: stop starting, start finishing.',
      hint: 'First review what hurts somebody. And pull P-7 only once there\'s room.',
      solution: `limit Writing 2
limit Review 3
top P-2
move P-2 to Merged
move P-3 to Merged`
    }
  ],
  quiz: [
    { q: 'Four agents write four times as much. The team\'s still two reviewers. What gets faster?', options: ['At first, only the pile in front of the review', 'Everything, four times as fast, from the idea to the customer', 'The tests'], answer: 0, explain: 'A chain is as fast as its narrowest point.' },
    { q: 'What helps the most, first of all?', options: ['Tell people to read faster', 'Smaller pull requests', 'Switch off the review'], answer: 1, explain: '100 lines get read.' },
    { q: 'You have two pull requests waiting. What do you do now?', options: ['Begin a third one', 'Wait', 'Review one from somebody else'], answer: 2, explain: 'Stop starting, start finishing.' }
  ],
  project:
  {
    id: 'reviews-narrow-p',
    title: 'Your narrow place',
    instructions: `<p>Look at the last ten pull requests (your own or those of an open project).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How long did each one wait for the first review?', placeholder: '...', rows: 4 }, { label: '2. How big were they? Is there a connection?', placeholder: '...', rows: 4 }, { label: '3. Which ones were merged without a single remark?', placeholder: '...', rows: 4 }, { label: '4. Which limit would you agree on?', placeholder: '...', rows: 4 }, { label: '5. What could a machine have checked beforehand?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a number for the waiting time', 'The limit is written down where everybody sees it'],
    model: `<p><b>Waiting:</b> middle value 26 hours, the longest one 6 days.</p>
<p><b>Size:</b> below 150 lines: the same day. Above 600: days.</p>
<p><b>No remark:</b> three, all over 700 lines. Hm.</p>
<p><b>Limit:</b> at most two of your own waiting.</p>
<p><b>Machine:</b> half of the remarks were about formatting.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
