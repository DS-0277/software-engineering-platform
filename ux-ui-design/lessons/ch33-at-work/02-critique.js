window.LESSONS.push({
  id: 'critique',
  title: 'Giving and taking critique',
  summary: 'Rules that keep it useful.',
  sections: [
    {
      heading: '"I don\'t like it" isn\'t critique',
      html: `
<p><b>Critique</b> in design doesn't mean finding fault. It means looking together at whether a design reaches its goal. Good teams do it every week, for 45 minutes, with unfinished work. Bad ones do it once, at the end, and somebody cries.</p>
`
    },
    {
      heading: 'Rules for the hour',
      html: `
<ol><li><b>Whoever shows, says:</b> goal, stage, question. "It's 40% finished. It's about the order."</li><li><b>First understand, then judge.</b> Two minutes of only questions of understanding.</li><li><b>Observation, effect, goal:</b> "The prices are bold (observation). I look there first (effect). But we want the last ferry to be seen (goal)."</li><li><b>Ask before suggesting.</b> "Have you considered ...?"</li><li><b>Say what works too.</b> Otherwise it gets removed next time.</li><li><b>Whoever shows, decides.</b> Critique isn't a vote.</li><li><b>One person writes along.</b> Preferably not the one who's showing.</li></ol>
`
    },
    {
      heading: 'Taking it',
      html: `
<ul><li><b>Listen to the end.</b> Breathe. Write it down.</li><li><b>Ask back</b> instead of explaining: "What did you expect there?"</li><li>If you have to explain it, then the design doesn't.</li><li><b>"Thank you" is a complete answer.</b> You can decide tomorrow.</li><li><b>You aren't your screen.</b> On a bad day, say: "I need a break before I answer."</li></ul>
`
    },
    {
      heading: 'Giving it',
      html: `
<p>Before every remark, ask yourself: <b>does it help the goal, or is it my taste?</b> Taste is allowed, but then say so: "Purely my taste: the blue's too cold for me."</p>
`,
      tip: 'In writing, everything sounds twice as hard. For comments in the file, therefore: a question instead of a judgement, and for difficult things a telephone call.'
    }
  ],
  exercises: [
    {
      id: 'critique-1',
      title: 'Useful or useless?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Useful', 'Useless'],
      items: [
      { text: '"I look at the picture first, and miss the price"', bucket: 'Useful', why: 'Observation and effect.' },
      { text: '"Somehow not modern enough"', bucket: 'Useless', why: 'Nobody knows what to do.' },
      { text: '"How does Henrik get back from here?"', bucket: 'Useful', why: 'A question about a person.' },
      { text: '"I\'d have done it completely differently"', bucket: 'Useless', why: 'And how? And why?' },
      { text: '"The distance between the groups helps me very much, keep it"', bucket: 'Useful', why: 'Says what works.' },
      { text: '"My sister thinks it\'s ugly"', bucket: 'Useless', why: 'Not in the target group, no reason.' }
    ]
    },
    {
      id: 'critique-2',
      title: 'Two colleagues contradict each other',
      instructions: `<p>Mai wants the price at the top, Theo at the bottom. Both look at you.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What speaks for each, for our goal? And how could we find out quickly?"', why: 'Goal and test decide.' },
      { text: 'In the middle', why: 'The worst of both.' },
      { text: 'The one with more years at the company wins', why: 'Then rank decides.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How is a useful remark built?', options: ['Praise, criticism, praise', 'Observation, effect, goal', 'As short as possible, with a grade from one to six at the end of every sentence'], answer: 1, explain: '"The prices are bold, I look there first, but it\'s about the ferry."' },
    { q: 'Who decides after a critique?', options: ['The person whose design it is', 'The majority', 'Whoever has been working at the company for the longest, since they have the most experience'], answer: 0, explain: 'With a reason for what\'s changed and what isn\'t.' },
    { q: 'Somebody doesn\'t understand your design. What do you do first?', options: ['Explain it once more, more slowly', 'Point out to them where it\'s written, so that they pay more attention to it next time', 'Ask where they looked and what they expected'], answer: 2, explain: 'If you have to explain it, the design doesn\'t.' }
  ],
  project:
  {
    id: 'critique-p',
    title: 'A critique hour',
    instructions: `<p>Show your design to two or three people, or criticise a stranger's as if they were sitting at the table.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Goal, stage and question (three sentences at the beginning)', placeholder: '...', rows: 4 }, { label: 'Three remarks: observation, effect, goal', placeholder: '...', rows: 4 }, { label: 'What works and should stay?', placeholder: '...', rows: 4 }, { label: 'What do you take with you, what not, and why?', placeholder: '...', rows: 4 }, { label: 'At which remark did you want to defend yourself?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve asked back at least once instead of explaining'],
    model: `<p><b>Beginning:</b> "It's about whether you see at once if you have to do something. Half finished. Don't look at the colours."</p>
<p><b>Remarks:</b> 1. "I read 'Alex' and don't know what for." 2. "The date's larger than the bin." 3. "Where's next week?"</p>
<p><b>Stays:</b> only one question on the page.</p>
<p><b>Taken:</b> bin larger, "Alex takes out the paper". <b>Not:</b> the whole month, it gets crowded.</p>
<p><b>Defended:</b> with the date. It was my favourite.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
