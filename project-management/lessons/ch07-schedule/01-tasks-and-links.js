window.LESSONS.push({
  id: 'tasks-and-links',
  title: 'Tasks and links',
  summary: 'Four kinds of dependency, with head starts and waiting times.',
  sections: [
    {
      heading: 'Why the order matters',
      html: `
<p>You have the work packages and their durations. If you simply write them one below the other, the café takes 160 days. If you do everything at once, it takes 15, and the roof lies on the lawn because there are no walls yet.</p>
<p>The truth lies in between, and it is hidden in one question that you ask of every task: <b>"What has to be finished before this can begin?"</b> The answer is a <b>dependency</b>, or link. The task before is called the <i>predecessor</i>, the one after it the <i>successor</i>.</p>
`
    },
    {
      heading: 'Four kinds of link',
      html: `
<div class="tbl"><table><tr><th>Short</th><th>Name</th><th>Means</th><th>Example</th></tr><tr><td><b>FS</b></td><td>Finish to start</td><td>B can begin when A is finished</td><td>Walls first, then the roof</td></tr><tr><td><b>SS</b></td><td>Start to start</td><td>B can begin when A has begun</td><td>Painting begins two days after plastering began</td></tr><tr><td><b>FF</b></td><td>Finish to finish</td><td>B can finish when A is finished</td><td>The kitchen inspection can only end when the last machine is in</td></tr><tr><td><b>SF</b></td><td>Start to finish</td><td>B can finish when A has begun</td><td>The old till is switched off only when the new one is running</td></tr></table></div>
<p>About nine of ten links are FS. Use the others when they make the plan truer, not to show that you know them.</p>
`
    },
    {
      heading: 'Head start and waiting time',
      html: `
<p>A link can have a number of days.</p>
<p><b>Lag</b> is waiting time: <code>FS+3</code> means "three days after the end". Paint and concrete have to dry. Nobody works in that time, but it passes.</p>
<p><b>Lead</b> is a head start: <code>FS-2</code> means "two days before the end". The painter can begin in the first room while the plasterer is still in the last one.</p>
<p>In our planner you write it into the column "Waits for": <code>A</code> is a normal link, <code>A FS+3</code> has a waiting time, <code>A SS+2</code> begins two days after A began.</p>
`
    },
    {
      heading: 'Must it be, or do we want it?',
      html: `
<p>Some links are <b>laws of nature</b>: no roof without walls. Others are <b>habits or wishes</b>: "We always paint before we lay the floor." The first ones you can't change. The second ones are your reserve when time gets short. Write beside a link which of the two it is.</p>
<p>And don't forget the links to the outside: the permission of the town, the delivery of the oven. They have no worker in your team, but they have a duration.</p>
`,
      tip: 'Every task except the first and the last needs at least one predecessor and one successor. A task without a successor is one that apparently nobody needs.'
    }
  ],
  exercises: [
    {
      id: 'tasks-and-links-1',
      title: 'Four links, one afternoon',
      instructions: `<p>Build in the links for the guest room. The words tell you which kind it is.</p>
<ul><li><b>B, painting,</b> may begin <b>two days after</b> the plastering <b>has begun</b>.</li><li><b>C, floor,</b> begins when the painting is finished, and the paint has to <b>dry for 1 day</b> first.</li><li><b>D, tables,</b> begins when the floor is finished.</li></ul>`,
      kind: 'plan',
      plan: `start 2027-04-05
A | Plaster the walls | 5
B | Paint | 5
C | Lay the floor | 3
D | Set up the tables | 1`,
      can: ['links'], show: ['gantt', 'net'],
      goals: [
      { t: 'B begins two days after A has begun', f: function (s, h) { return (/^A SS\+2/.test(h.links('B'))); } },
      { t: 'C begins one day after the end of B', f: function (s, h) { return (/^B( FS)?\+1/.test(h.links('C'))); } },
      { t: 'D follows C', f: function (s, h) { return (h.links('D') === 'C'); } }
    ],
      ask: [
      { q: 'How long does the room take now?', options: [['12 days', '2 days of plastering alone, then 5 of painting, 1 of drying, 3 of floor, 1 of tables.'], ['9 days', 'Then the drying is missing, and something else as well.'], ['14 days: 5 + 5 + 3 + 1', 'That would be everything one after the other, and without drying.']], answer: 0 }
    ],
      hint: '<code>A SS+2</code> in the line of B, <code>B FS+1</code> in the line of C.',
      solution: `links B = A SS+2
links C = B FS+1
links D = C`
    },
    {
      id: 'tasks-and-links-2',
      title: 'Law of nature or habit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Law of nature', 'Habit or wish'],
      items: [
      { text: 'The walls carry the roof', bucket: 'Law of nature', why: '' },
      { text: 'Concrete must dry before somebody walks on it', bucket: 'Law of nature', why: '' },
      { text: 'The oven needs electricity before it can be tested', bucket: 'Law of nature', why: '' },
      { text: 'The chairs are ordered after the tables have arrived', bucket: 'Habit or wish', why: '' },
      { text: 'The staff training begins when the building is finished', bucket: 'Habit or wish', why: '' },
      { text: 'Ida wants to see the walls before she chooses the lamps', bucket: 'Habit or wish', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "B: A SS+2" mean?', options: ['B begins two days after A has finished', 'B can begin two days after A has begun', 'B takes two days longer than A', 'B and A end together'], answer: 1, explain: 'SS means start to start. The number is the waiting time.' },
    { q: 'Paint has to dry for two days. How do you write that?', options: ['As a task of the painter', 'As a waiting time: FS+2', 'As a head start: FS-2', 'Not at all'], answer: 1, explain: 'You can also make a task "Drying" out of it. Then everybody sees it.' },
    { q: 'Which link do most plans use in nine of ten cases?', options: ['Finish to start', 'Start to start', 'Finish to finish', 'Start to finish'], answer: 0, explain: 'The others are for cases in which FS would be untrue.' }
  ],
  project:
  {
    id: 'tasks-and-links-p',
    title: 'Links in a meal',
    instructions: `<p>Plan a meal with three courses for six people. That's a real little network with one deadline: 19:00.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Eight to twelve tasks with minutes', placeholder: 'A ...', rows: 4 }, { label: '2. The links. At least one with a waiting time, and one that isn\'t FS', placeholder: '...', rows: 4 }, { label: '3. Which links are laws of nature, which are habits?', placeholder: '...', rows: 4 }, { label: '4. When do you have to begin?', placeholder: '...', rows: 4 }],
    checklist: ['Every task except the first has a predecessor', 'There is at least one waiting time in which nobody works', 'I found a link that I could give up if time gets short', 'There is one oven and one cook in my plan'],
    model: `<p><b>Tasks:</b> A shopping 40, B dough for the bread 15, C bread rises 60 (waiting), D bread bakes 35, E soup 30, F vegetables cut 20, G vegetables in the oven 40, H dessert 20, I dessert cools 90 (waiting), J lay the table 10.</p>
<p><b>Links:</b> B and F and H after A. C after B. D after C. G after D (one oven!). E: SS with F. I after H. J needs to be finished when the guests come: FF.</p>
<p><b>Law of nature:</b> dough rises, dessert cools. <b>Because of the oven:</b> D before G, that's a resource, not nature. <b>Habit:</b> I lay the table last.</p>
<p><b>Start:</b> A 40 + B 15 + C 60 + D 35 + G 40 = 190 minutes, so at 15:50. With a bit of air: 15:30.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
