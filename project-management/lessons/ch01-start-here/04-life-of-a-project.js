window.LESSONS.push({
  id: 'life-of-a-project',
  title: 'The life of a project',
  summary: 'Five kinds of work, from the first idea to the last goodbye, and why checking doesn\'t come after doing.',
  sections: [
    {
      heading: 'From an idea to an open door',
      html: `
<p>Every project goes through the same kinds of work, whether it takes a day or five years:</p>
<ol><li><b>Starting.</b> Is it worth it? What is the goal? Who decides? It ends with a yes, or with a no that saves a lot of money.</li><li><b>Planning.</b> What has to be done, by whom, in which order, for how much? What could go wrong?</li><li><b>Doing.</b> The work itself. Here most of the money is spent.</li><li><b>Checking and steering.</b> Where are we compared with the plan? What do we change?</li><li><b>Closing.</b> Handing over, paying the last bills, learning something, saying thank you.</li></ol>
<p>The PMBOK Guide, the best-known handbook of the profession, calls them initiating, planning, executing, monitoring and controlling, and closing.</p>
`
    },
    {
      heading: 'They are not five boxes in a row',
      html: `
<p>Checking starts on the first day, not after the doing. Planning never quite stops, because you learn something new every week. In the middle of the building work you are back at the plan, because the ground is wetter than expected.</p>
<p>In agile projects you go through all five in every short round: choose, plan, build, show, learn. In Chapters 14 to 18 you will do that with the app. The work is the same, only the rounds are shorter.</p>
`
    },
    {
      heading: 'A mistake gets more expensive every week',
      html: `
<p>Moving the kitchen door costs:</p>
<div class="tbl"><table><tr><th>When</th><th>What has to be done</th><th>Cost</th></tr><tr><td>On the sketch</td><td>Use an eraser</td><td>$0</td></tr><tr><td>In the building plans</td><td>Draw them again, ask for permission again</td><td>$400</td></tr><tr><td>When the walls stand</td><td>Cut, support, close, paint</td><td>$3,500</td></tr><tr><td>After the opening</td><td>All of that, plus two days closed</td><td>$6,000</td></tr></table></div>
<p>So early questions are cheap, even if they feel slow. And for things that can be tried out cheaply, such as a screen of an app, it is worth building a rough version early, just to find the mistakes.</p>
`,
      tip: 'At the start of a project people have the most freedom and the least knowledge. Use the freedom to buy knowledge: ask, visit, try.'
    }
  ],
  exercises: [
    {
      id: 'life-of-a-project-1',
      title: 'From idea to café',
      instructions: `<p>Put these moments of the café project in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Rosa says yes to the goal and the money', 'Tom and you list all the work', 'The town gives permission to build', 'The walls and the roof go up', 'The safety check of the kitchen is passed', 'The café manager gets the keys and the manuals', 'The team sits together and writes down what it learned']
    },
    {
      id: 'life-of-a-project-2',
      title: 'The impatient start',
      instructions: `<p>The digger is on the site by accident, for free, for one day. The permission to build isn't there yet. The driver offers to dig already. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, a free day is a free day.', why: 'If the permission asks for another place, the pit is in the wrong spot. Then "free" gets expensive.' },
      { text: 'No. Without the permission we don\'t know whether the pit is in the right place, and digging without it can cost a fine. But could the digger level the path that we need in any case?', why: 'You don\'t lose the chance, and you don\'t bet on a decision that others make.' },
      { text: 'You ask the driver to decide.', why: 'The driver knows digging, not your permission.' },
      { text: 'You call Rosa and ask for the money for a second digger.', why: 'This answers a question that nobody asked.' }
    ],
      answer: 1,
      explain: 'Starting early is fine where the decision can\'t change the work any more.'
    }
  ],
  quiz: [
    { q: 'When does checking begin?', options: ['When the work is finished', 'When something goes wrong', 'On the first day', 'When half of the money is spent'], answer: 2, explain: 'If you only check at the end, you find out what went wrong but can\'t change it any more.' },
    { q: 'Why are changes cheaper at the beginning?', options: ['Because people work more slowly then', 'Because little has been built that would have to be undone', 'Because prices rise every year', 'Because nobody notices them'], answer: 1, explain: 'That is why it is worth asking and trying out a lot in the first weeks.' },
    { q: 'A project is stopped after the starting phase, because it wouldn\'t pay off. What is that?', options: ['A failure of the project manager', 'A good result: it cost little and saved a lot', 'A sign of bad planning', 'Something that must not happen'], answer: 1, explain: 'The starting phase exists so that somebody can say no.' }
  ],
  project:
  {
    id: 'life-of-a-project-p',
    title: 'Your project in five parts',
    instructions: `<p>Choose a small project that you really want to do in the next months: a party, a trip, a shelf, a website. Go through its whole life.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Starting: why, for whom, and who says yes?', placeholder: '...', rows: 4 }, { label: 'Planning: the five largest pieces of work', placeholder: '...', rows: 4 }, { label: 'Doing: who does what?', placeholder: '...', rows: 4 }, { label: 'Checking: on which days will you compare, and with what?', placeholder: '...', rows: 4 }, { label: 'Closing: how will you know that it is over?', placeholder: '...', rows: 4 }],
    checklist: ['The "why" isn\'t the same as the "what"', 'Every piece of work has a name next to it', 'I check at least once before half of the time is over', 'The end can be seen by somebody else'],
    model: `<p><b>Starting:</b> A birthday party for my mother, who turns 70 and sees her old friends too rarely. My sister and I say yes, together.</p>
<p><b>Planning:</b> guest list and invitations, room, food, music and photos, travel for two guests from far away.</p>
<p><b>Doing:</b> I do the room and the food, my sister the invitations and the travel, my cousin the music.</p>
<p><b>Checking:</b> Two weeks after the invitations: how many have answered? Four weeks before: is the room confirmed in writing? One week before: a list of everything that is open.</p>
<p><b>Closing:</b> The room is clean and handed over, the bills are paid, everybody has the photos. And we have written down what we would do differently for her 75th.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
