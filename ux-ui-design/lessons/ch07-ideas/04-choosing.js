window.LESSONS.push({
  id: 'choosing',
  title: 'Choosing',
  summary: 'Value to people, effort, risk.',
  sections: [
    {
      heading: 'Sixteen ideas, room for three',
      html: `
<p>On the wall hang sixteen sketches. Everyone has a favourite. If you ask now "Which is the best?", the best speaker wins.</p>
<p>So ask more precise questions, each on its own:</p>
<ul><li><b>Desirable:</b> does it solve the problem of the person in the problem statement? How well?</li><li><b>Feasible:</b> can we build it with our people and our technology in the time we have?</li><li><b>Viable:</b> can the company pay for it in the long run? Does it fit?</li></ul>
<p>And with every idea, a fourth: <b>how sure are we?</b></p>
`
    },
    {
      heading: 'Reading the map',
      html: `
<ul><li><b>Upper left, much value for little effort:</b> do it now.</li><li><b>Upper right:</b> worth it, but plan it, and test it before.</li><li><b>Lower left:</b> small pleasures. Only if they really take an hour.</li><li><b>Lower right:</b> leave it. Even if it's the favourite of somebody important.</li></ul>
<p>The value should be judged by those who've met the passengers, the effort by Theo. If each judges the other one's axis, the map is worthless.</p>
`
    },
    {
      heading: 'Keep the reasons',
      html: `
<p>Write down in two sentences <b>why</b> you chose something and what you left out. In three months, somebody will ask: "Why don't we have a light on the pier?" Then you don't have to begin all over again.</p>
<p>And don't throw the other ideas away. Hang them up as "not now".</p>
`,
      tip: 'If two ideas are equally good, take the one that you can test sooner. After that, you know more about both.'
    }
  ],
  exercises: [
    {
      id: 'choosing-1',
      title: 'Sort eight ideas for families',
      instructions: `<p>Problem: Marek needs to be sure of the whole price before queuing. Sort the ideas. The notes say what Theo estimates.</p>`,
      kind: 'wall',
      notes: `a | Write the ages beside the prices | butter | 1 hour
b | "2 adults, 1 child, 2 bicycles": the page adds it up | butter | 2 days
c | A family ticket with one price | mint | 3 weeks, needs Grace
d | Chatbot for questions about prices | sky | 8 weeks
e | A price list with drawings at the pier | butter | 1 day
f | A 3D tour through the price list | sky | 6 weeks
g | All children free until September | mint | costs $30,000
h | Heart animation after buying | peach | 2 hours`,
      groups: ['Do it now', 'Plan and test', 'Small extra, perhaps', 'Leave it'], fixed: true,
      goals: [
      { t: 'Three quick helpers come first', f: function (s, h) { return (['a', 'b', 'e'].every(function (k) { return h.of(k) === 'Do it now'; })); } },
      { t: 'Two ideas are valuable but need a decision', f: function (s, h) { return (['c', 'g'].every(function (k) { return h.of(k) === 'Plan and test'; })); } },
      { t: 'Two cost a lot and hardly help', f: function (s, h) { return (['d', 'f'].every(function (k) { return h.of(k) === 'Leave it'; })); } },
      { t: 'The heart doesn\'t stand in the way', f: function (s, h) { return (h.of('h') === 'Small extra, perhaps'); } }
    ],
      hint: 'Ask first: does it help Marek before the queue? Then look at the effort.',
      solution: `a b e -> Do it now
c g -> Plan and test
h -> Small extra, perhaps
d f -> Leave it`
    },
    {
      id: 'choosing-2',
      title: 'Grace\'s favourite',
      instructions: `<p>Grace loves the light on the pier. On the map, it's at the bottom right. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Move it up a little', why: 'Then nobody believes the map any more, and you don\'t either.' },
      { text: 'Ask what Grace likes about it, and look for that in the other ideas', why: '"It should be visible for everybody, even without a phone." That\'s a good requirement!' },
      { text: 'Say that it\'s a bad idea', why: 'It\'s a good idea for another problem.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Who should estimate the effort?', options: ['The person whose idea it was', 'The one who builds it', 'Everybody together, and then you take the average'], answer: 1, explain: 'And the value is judged by those who know the passengers.' },
    { q: 'What does "desirable" ask?', options: ['Whether it solves the problem of the people', 'Whether the team feels like doing it', 'Whether it can be paid for over the coming years'], answer: 0, explain: 'Desirable, feasible, viable: three different questions.' },
    { q: 'Why write down why an idea was left out?', options: ['To prove who was wrong', 'Because the law demands it for public projects', 'So that you don\'t start from scratch later'], answer: 2, explain: 'In three months, nobody remembers the reasons.' }
  ],
  project:
  {
    id: 'choosing-p',
    title: 'Your map',
    instructions: `<p>Take your eight ideas from before and put them on two axes.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How did you measure "value", and for whom?', placeholder: '...', rows: 4 }, { label: 'How did you estimate the effort, and whom could you ask?', placeholder: '...', rows: 4 }, { label: 'Which one is at the top left?', placeholder: '...', rows: 4 }, { label: 'Which favourite did you have to leave, and why?', placeholder: '...', rows: 4 }, { label: 'Your reasons in two sentences, for somebody who asks in three months', placeholder: '...', rows: 4 }],
    checklist: ['I judged the value by the problem, not by my own taste', 'There\'s at least one idea at the bottom right'],
    model: `<p><b>Value:</b> on how many Tuesdays would the bin really be on the street? <b>Effort:</b> asked Jo, who builds things.</p>
<p><b>Top left:</b> the flag. An hour, a stick, a piece of cloth.</p>
<p><b>Favourite I left:</b> the rolling bin. Stairs.</p>
<p><b>Reasons:</b> we took the flag, because everybody sees at a glance whose turn it is. We left out the app, since two of us never look at the group.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
