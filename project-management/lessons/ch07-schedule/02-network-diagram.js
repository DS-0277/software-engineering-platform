window.LESSONS.push({
  id: 'network-diagram',
  title: 'The network diagram',
  summary: 'Paths, forks and waiting points: a picture of what depends on what.',
  sections: [
    {
      heading: 'A map without distances',
      html: `
<p>If you draw every task as a box and every link as a line, you get a <b>network diagram</b>. It has no calendar. It only shows what depends on what, like the map of an underground railway: correct in its connections, not in its distances.</p>
<p>You find three things in it that no list shows you:</p>
<ul><li><b>Parallel paths.</b> What can go on at the same time?</li><li><b>Forks.</b> A task that five others wait for. The day it is late, everybody is late.</li><li><b>Meeting points.</b> A task that waits for five others. The slowest one decides.</li></ul>
`
    },
    {
      heading: 'Drawing it from the end',
      html: `
<p>Most people begin at the front and forget something. Begin at the back: "The café is open. What has to be finished for that?" Tables, team, permission. "And for the permission?" Kitchen, emergency exit. Like this you walk backwards until you reach the present day. What you find on the way is really needed. What you don't find, perhaps isn't.</p>
`
    },
    {
      heading: 'Mistakes you can see',
      html: `
<p><b>Dangling tasks.</b> They have no successor. Either somebody has forgotten a link, or nobody needs the result.</p>
<p><b>Loops.</b> A waits for B, B waits for C, C waits for A. Nothing can ever begin. The planner refuses it, and on paper it stands out at once.</p>
<p><b>Links across everything.</b> "F waits for A, B, C, D and E." If E waits for D and D for B anyway, then <code>E</code> is enough. Extra lines don't make the plan safer, only harder to read.</p>
`,
      tip: 'Put the tasks on sticky notes and draw the lines with your team on a large sheet. Every "wait, for that I need..." saves you a day later.'
    }
  ],
  exercises: [
    {
      id: 'network-diagram-1',
      title: 'A line too many',
      instructions: `<p>F "Kitchen machines" waits for D "Water" and E "Floor". E also waits for D. Which link could you leave out without changing anything?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'E waits for D', why: 'Then the pipes would be laid in the finished floor.' },
      { text: 'F waits for E', why: 'Then the machines would stand on the bare ground.' },
      { text: 'F waits for D', why: 'E comes after D anyway. So F automatically comes after D too. (You may leave it in if it\'s important to somebody. It isn\'t wrong.)' }
    ],
      answer: 2
    },
    {
      id: 'network-diagram-2',
      title: 'Drawing a network',
      instructions: `<p>How do you go about it?</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Take the work packages from the work breakdown structure', 'Begin at the end: what does the opening wait for?', 'Go backwards, task by task', 'Look for tasks without a successor', 'Take out lines that don\'t change anything', 'Go through it with the people who do the work']
    }
  ],
  quiz: [
    { q: 'What does a network diagram not show?', options: ['What depends on what', 'Which paths run in parallel', 'On which date something happens', 'Where paths meet'], answer: 2, explain: 'For dates there is the Gantt chart, in Lesson 7.5.' },
    { q: 'A task has no successor and isn\'t the last one. What does that mean?', options: ['It is critical', 'It can be left out in any case', 'A link is missing, or nobody needs it. Find out which', 'The planner has a mistake'], answer: 2, explain: 'Often it\'s something like "manual": everybody forgot who needs it.' },
    { q: 'At a meeting point, five paths come together. Which one decides when it goes on?', options: ['The most important one', 'The first one', 'The one that is finished last', 'The average'], answer: 2, explain: 'That\'s also why such points are late so often. More about that in Lesson 8.1.' }
  ],
  project:
  {
    id: 'network-diagram-p',
    title: 'Your network',
    instructions: `<p>Draw the network of the festival (Lesson 5.4), or of a project of your own, with 10 to 15 tasks. On paper is fine.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your tasks with letters', placeholder: 'A ... B ...', rows: 4 }, { label: '2. The links', placeholder: 'B after A, ...', rows: 4 }, { label: '3. Which paths run in parallel?', placeholder: '...', rows: 4 }, { label: '4. The largest fork and the largest meeting point. What does it mean if they are late?', placeholder: '...', rows: 4 }],
    checklist: ['I began at the end', 'No task dangles', 'I found something that can happen at the same time', 'Somebody else has looked at it'],
    model: `<p><b>Tasks:</b> A date and place, B permission, C power and water, D book the musicians, E find the food stands, F workshops, G poster and website, H rota for volunteers, I registration open, J set up, K festival, L clear up.</p>
<p><b>Links:</b> B, D, E, F after A. C after B and E (we have to know how many stands need power). G after D and F. I after G. H after I. J after C and H. K after J. L after K.</p>
<p><b>In parallel:</b> musicians, food stands and workshops.</p>
<p><b>Largest fork:</b> A. As long as the date isn't fixed, four people are waiting. <b>Largest meeting point:</b> J, set-up. That's why it gets its own plan with times.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
