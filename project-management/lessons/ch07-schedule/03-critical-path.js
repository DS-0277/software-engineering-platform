window.LESSONS.push({
  id: 'critical-path',
  title: 'The critical path',
  summary: 'Forward and backward pass, by hand, so that you know what the software does.',
  sections: [
    {
      heading: 'The longest path decides',
      html: `
<p>Several paths lead from the first task to the last one. The project is finished when the <b>longest</b> of them is finished. This one is called the <b>critical path</b>. It sounds dramatic, but it only means: a day's delay here is a day's delay for the whole project.</p>
<p>Everything else has spare time. That's why this path is the most useful thing in the whole plan. It tells you what you have to look at first every morning.</p>
`
    },
    {
      heading: 'Forward: how early?',
      html: `
<p>You go through the network from the front, and for every task you work out</p>
<ul><li><b>ES</b>, the earliest start: the largest EF of its predecessors</li><li><b>EF</b>, the earliest finish: ES + duration</li></ul>
<p>We begin with 0. If a task has several predecessors, take the <b>largest</b> EF. You have to wait for the slowest one.</p>
`
    },
    {
      heading: 'Backward: how late?',
      html: `
<p>Then you go back from the end:</p>
<ul><li><b>LF</b>, the latest finish: the smallest LS of its successors</li><li><b>LS</b>, the latest start: LF − duration</li></ul>
<p>Here you take the <b>smallest</b> value, because you have to be ready for the first one who is waiting.</p>
<p>The difference LS − ES is the spare time. Where it is <b>zero</b>, the task is critical.</p>
`
    },
    {
      heading: 'Three things that people get wrong',
      html: `
<p><b>Critical doesn't mean important.</b> The safety check with one day may be the most important task of all. The drying of the paint can be critical without anybody doing anything.</p>
<p><b>There can be several.</b> Two paths of the same length are both critical, and then you have two things to worry about.</p>
<p><b>It moves.</b> If you shorten the critical path, another one becomes the longest. So look again after every change.</p>
`,
      tip: 'Before you believe your software, do one small network by hand. Afterwards you\'ll see at once when the program shows nonsense because a link is missing.'
    }
  ],
  exercises: [
    {
      id: 'critical-path-1',
      title: 'Find it first, then check',
      instructions: `<p>Look at the network in your head or on paper first. <b>A 3, B 4 (after A), C 6 (after A), D 2 (after B), E 5 (after C), F 1 (after D and E).</b> The links are missing in the planner. Put them in, and compare.</p>`,
      kind: 'plan',
      plan: `start 2027-03-01
A | Agree on the menu | 3
B | Order dishes | 4
C | Order the oven | 6
D | Unpack dishes | 2
E | Connect the oven | 5
F | Trial cooking | 1`,
      can: ['links', 'days'], show: ['net', 'gantt'], tab: 'net',
      goals: [
      { t: 'All five links are in place', f: function (s, h) { return (h.links('B') === 'A' && h.links('C') === 'A' && h.links('D') === 'B' && h.links('E') === 'C' && h.links('F').replace(/ /g,'').split(',').sort().join() === 'D,E'); } },
      { t: 'Now make the other path the critical one by changing only B', f: function (s, h) { return (h.t('B').critical && !h.t('C').critical && h.t('C').d === 6); } }
    ],
      ask: [
      { q: 'Which path is critical?', options: [['A, C, E, F: 15 days', '3 + 6 + 5 + 1.'], ['All of them', 'B and D have spare time.'], ['A, B, D, F: 10 days', 'It is the shorter one.']], answer: 0 }
    ],
      hint: 'The upper path has 5 days less. So B needs more than 4 + 5 days.',
      solution: `links B = A
links C = A
links D = B
links E = C
links F = D, E
days B 10`
    },
    {
      id: 'critical-path-2',
      title: 'A day earlier',
      instructions: `<p>The critical path has 40 days, the second longest 38. You shorten a task on the critical path by five days. How long does the project take now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '38 days', why: 'After two days the second path is the longest. The other three days are wasted money.' },
      { text: '40 days', why: 'It has become shorter, only not by five days.' },
      { text: '35 days', why: 'Then you\'ve forgotten the second path.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is the critical path?', options: ['The path with the most important tasks', 'The path with the most tasks', 'The longest path through the network, which decides the end', 'The path with the highest cost'], answer: 2, explain: 'One day later here means one day later at the end.' },
    { q: 'A task has two predecessors with EF 8 and EF 11. When can it start at the earliest?', options: ['On day 8', 'On day 11', 'On day 9.5', 'On day 19'], answer: 1, explain: 'Forward: always the largest.' },
    { q: 'On the way back, a task has two successors with LS 14 and LS 20. What is its LF?', options: ['14', '17', '20', '34'], answer: 0, explain: 'Backward: always the smallest.' }
  ],
  project:
  {
    id: 'critical-path-p',
    title: 'By hand',
    instructions: `<p>Take your network from the last lesson, or the recipe from Lesson 7.1. Work it out by hand.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. ES and EF for each task (forward)', placeholder: '...', rows: 4 }, { label: '2. LS and LF for each task (backward)', placeholder: '...', rows: 4 }, { label: '3. The critical path and its length', placeholder: '...', rows: 4 }, { label: '4. The second longest path. How much shorter is it?', placeholder: '...', rows: 4 }],
    checklist: ['At meeting points I took the largest EF', 'On the way back I took the smallest LS', 'The last task has LF = EF', 'I know what happens if I make the critical path shorter'],
    model: `<p><b>The meal, in minutes.</b> A shopping 0 to 40. B dough 40 to 55. C rising 55 to 115. D baking 115 to 150. G vegetables 150 to 190. H dessert 40 to 60. I cooling 60 to 150. F cutting 40 to 60.</p>
<p><b>Backward from 190:</b> G 150. D 115. C 55. B 40. A 0. I: latest finish 190, so start 100. H 80. F 130.</p>
<p><b>Critical:</b> A, B, C, D, G: 190 minutes.</p>
<p><b>Second longest:</b> A, H, I: 150 minutes, 40 less. So if I bake the bread the day before, only 40 minutes are saved, not 110.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
