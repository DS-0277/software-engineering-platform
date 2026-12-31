window.LESSONS.push({
  id: 'ten-principles',
  title: 'Ten principles on one page',
  summary: 'Nielsen\'s ten rules of thumb, with examples from the harbour.',
  sections: [
    {
      heading: 'Why old rules still hold',
      html: `
<p>In 1994, Jakob Nielsen put together ten principles for interfaces. There were no smartphones then. The ten are still used everywhere, because they describe <b>people</b>, not technology.</p>
<p>They're called <b>heuristics</b>, rules of thumb. They don't tell you what to draw, but they show you where to look. You know half of them already from the last three lessons.</p>
`
    },
    {
      heading: 'Number 7 is often forgotten',
      html: `
<p>Leila buys the same ticket five times a week. Marek buys one in a lifetime. Must the design choose? No. A line at the top, "Again: Alder, 09:40, $12", takes nothing away from Marek and saves Leila a whole minute every day.</p>
`
    },
    {
      heading: 'Rules of thumb, not laws',
      html: `
<p>The principles can contradict each other. More help (10) means more text (8). A question before deleting (5) slows down experts (7). Then ask: who's here, how often, and what does an error cost?</p>
<p>Someone who only ticks off boxes hasn't judged a design yet. The number of a principle isn't an argument either. "It breaks number 6" doesn't help Theo. "People have to know the code by heart" does.</p>
`,
      tip: 'Learn the ten with your own examples. An annoying parking machine stays in the memory better than any definition.'
    }
  ],
  exercises: [
    {
      id: 'ten-principles-1',
      title: 'Which principle is broken?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Recognition instead of recall', 'Status', 'Real world', 'Freedom', 'Consistency'],
      items: [
      { text: 'The help says "Press F7 for returns"', bucket: 'Recognition instead of recall', why: 'You have to know it by heart.' },
      { text: 'After sending, the page stays exactly the same', bucket: 'Status', why: 'Did it work?' },
      { text: '"Your session token is invalid"', bucket: 'Real world', why: 'Nobody has a session token in their pocket.' },
      { text: 'A tour with seven pages and no way to skip it', bucket: 'Freedom', why: 'There\'s no exit.' },
      { text: '"Save" is on the right on one page and on the left on the next', bucket: 'Consistency', why: 'The hand learns a place, and then it\'s wrong.' },
      { text: 'The lift doesn\'t show which floor it\'s on', bucket: 'Status', why: 'You don\'t know what\'s going on.' },
      { text: 'Pressing "Back" deletes the form', bucket: 'Freedom', why: 'You\'re punished for going back.' }
    ]
    },
    {
      id: 'ten-principles-2',
      title: 'Two principles, one screen',
      instructions: `<p>Theo wants a small explanation beside every field ("Help", number 10). Noor says that makes the page noisy (number 8). What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave out all explanations', why: 'Then the hard fields remain hard.' },
      { text: 'Explain only the two fields people got stuck on in the test', why: 'Help where it\'s needed, calm everywhere else.' },
      { text: 'Put all explanations on a separate page', why: 'Nobody goes there in the middle of a booking.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why do principles from 1994 still work?', options: ['Because interfaces have hardly changed', 'Because they describe people, not devices', 'Because Nielsen updates them for every new phone'], answer: 1, explain: 'The memory, the eyes and the impatience are the same as ever.' },
    { q: 'What is a heuristic?', options: ['A rule of thumb that tells you where to look', 'A law that every design must fulfil', 'A test with users'], answer: 0, explain: 'It helps you find problems. Whether they matter, people show you.' },
    { q: '"Again: Alder, 09:40, $12" on the first screen. Which principle is it?', options: ['Error prevention', 'Help and documentation in the right place', 'Flexibility and efficiency for regulars'], answer: 2, explain: 'A short cut for those who come often, invisible to the others.' },
    { q: 'How do you report a problem to a developer?', options: ['"It violates heuristic number 6."', '"People have to know the code by heart."', '"It isn\'t user friendly."'], answer: 1, explain: 'Name what happens to people. The number can stand in brackets.' }
  ],
  project:
  {
    id: 'ten-principles-p',
    title: 'Your own poster',
    instructions: `<p>Find an example for five of the ten principles, from your own week.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Principle and example 1 (good or broken)', placeholder: '...', rows: 4 }, { label: 'Principle and example 2', placeholder: '...', rows: 4 }, { label: 'Principle and example 3', placeholder: '...', rows: 4 }, { label: 'Principle and example 4', placeholder: '...', rows: 4 }, { label: 'Principle and example 5', placeholder: '...', rows: 4 }],
    checklist: ['At least two examples aren\'t from a screen', 'At least two are good ones'],
    model: `<p><b>1, status, good:</b> the kettle with a glass side. I can see it boiling.</p>
<p><b>4, consistency, broken:</b> in our kitchen, the cold tap is on the left, in the bathroom on the right.</p>
<p><b>5, prevention, good:</b> the washing machine doesn't open while there's water in it.</p>
<p><b>6, recognition, good:</b> the supermarket scale has pictures of the fruit.</p>
<p><b>9, errors, broken:</b> "Something went wrong." from my bank, on a Friday evening.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
