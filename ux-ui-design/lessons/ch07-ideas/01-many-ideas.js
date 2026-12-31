window.LESSONS.push({
  id: 'many-ideas',
  title: 'Many ideas first',
  summary: 'Quantity, then choice.',
  sections: [
    {
      heading: 'The first idea is everybody\'s idea',
      html: `
<p>The problem is on the wall: "Leila needs to know early whether the ferry sails." Everybody in the room has the same thought: <i>push message</i>. That's normal. The first idea is the one that lies closest, and usually the one the competition had as well.</p>
<p>Good ideas often come only <b>after</b> the obvious ones are out. So at the start, you don't collect good ideas but <b>many</b>. You choose later, and separately. If you judge while inventing, you stop inventing.</p>
`
    },
    {
      heading: 'Crazy Eights',
      html: `
<p>A well-known exercise for this:</p>
<ol><li>Fold a sheet of paper three times. That gives you eight boxes.</li><li>Eight minutes, one idea per box. A minute each, with a thick pen.</li><li>No talking, no rubber. A box with an arrow and two words is enough.</li><li>Then show them round: everyone has one minute, nobody criticises.</li></ol>
<p>After box four, it gets hard. That's exactly where it gets interesting.</p>
`
    },
    {
      heading: 'When nothing comes any more',
      html: `
<p>Ask yourself questions that shift the problem:</p>
<ul><li><b>Without it:</b> what if there were no phone, no electricity, no text?</li><li><b>Somebody else:</b> how would a nursery, a football club or a lighthouse keeper solve it?</li><li><b>Reversed:</b> how could we make it as bad as possible? Then turn it round.</li><li><b>Extreme:</b> for one single person? For a million? In ten seconds?</li><li><b>Take away:</b> what could we leave out, so that the problem doesn't even arise?</li></ul>
<p>The last one is often the best. "The ticket is valid on every ferry" makes ten screens superfluous.</p>
`,
      tip: 'Draw badly on purpose. If your sketch is beautiful, you\'ll defend it.'
    }
  ],
  exercises: [
    {
      id: 'many-ideas-1',
      title: 'Diverge or converge?',
      instructions: `<p>Which sentence belongs to collecting, and which to choosing?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Collecting', 'Choosing'],
      items: [
      { text: '"And what if we used the church bell?"', bucket: 'Collecting', why: 'Wild, and nobody\'s judging.' },
      { text: '"Which of these could we test by Friday?"', bucket: 'Choosing', why: 'Now it\'s about feasibility.' },
      { text: '"Three more, then we\'ll stop."', bucket: 'Collecting', why: 'Quantity comes first.' },
      { text: '"This one doesn\'t work without a signal."', bucket: 'Choosing', why: 'Correct, and disastrous if it comes in the first minute.' },
      { text: '"Let\'s combine yours and mine."', bucket: 'Collecting', why: 'Building on others creates new ones.' },
      { text: '"Which one helps Leila the most?"', bucket: 'Choosing', why: 'Measured against the problem.' }
    ]
    },
    {
      id: 'many-ideas-2',
      title: 'In the third minute',
      instructions: `<p>You're collecting ideas. Priya says: "A light at the harbour?" Theo: "That'll never get a permit." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write it on the wall and say: "We\'ll check that at eleven."', why: 'The idea stays, the objection isn\'t lost, and each has its time.' },
      { text: 'Discuss the permit', why: 'Ten minutes later you have one idea and a legal opinion.' },
      { text: 'Agree with Theo and cross it out', why: 'From now on, everybody checks before speaking. The room goes quiet.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why do you separate collecting and choosing?', options: ['Whoever judges at the same time stops inventing', 'So that the meeting takes longer and everyone gets to speak', 'Because the choosing is done by the managing director'], answer: 0, explain: 'Both are needed, one after the other.' },
    { q: 'In Crazy Eights, the last boxes are hard. Why is that good?', options: ['Because the others can then rest', 'The obvious ideas are out by then', 'Because the last idea is always the best one of all'], answer: 1, explain: 'Now you have to look further afield.' },
    { q: 'What\'s a good question when you\'re stuck?', options: ['"Why aren\'t we creative?"', '"What have the large airlines spent the most money on lately?"', '"What if there were no phones?"'], answer: 2, explain: 'A limit pushes the thoughts onto another track.' }
  ],
  project:
  {
    id: 'many-ideas-p',
    title: 'Eight boxes on paper',
    instructions: `<p>Choose a problem from your everyday life ("Nobody in our house knows when the bins go out") and do Crazy Eights on real paper.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The problem, as "How might we ...?"', placeholder: '...', rows: 4 }, { label: 'Your eight ideas, a few words each', placeholder: '...', rows: 4 }, { label: 'Which one is the strangest? What\'s good about it?', placeholder: '...', rows: 4 }, { label: 'Which two could be combined?', placeholder: '...', rows: 4 }, { label: 'In which box did it become difficult?', placeholder: '...', rows: 4 }],
    checklist: ['I used eight minutes, not thirty', 'At least two ideas need no screen'],
    model: `<p><b>HMW</b> make sure that somebody puts the bins out?</p>
<p><b>Eight:</b> calendar on the door; message in the group; the first one home on Tuesday; a bin that beeps; a red flag that goes from door to door; pay the neighbours' child; no bin at all, we bring it away together; a bin with wheels that rolls down by itself.</p>
<p><b>Strangest:</b> the flag. Good about it: you can <i>see</i> whose turn it is, without any app.</p>
<p><b>Combined:</b> flag plus "first one home".</p>
<p><b>Difficult</b> in box 5. The flag was box 5.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
