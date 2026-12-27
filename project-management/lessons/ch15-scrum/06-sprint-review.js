window.LESSONS.push({
  id: 'sprint-review',
  title: 'The sprint review',
  summary: 'Showing real work and hearing the truth.',
  sections: [
    {
      heading: 'A working meeting, not a show',
      html: `
<p>At the end of the sprint, you invite those for whom you're doing all this: customers, the shop team, Rosa. For a sprint of a month, at most four hours, for two weeks usually one or two.</p>
<p>Together you look at <b>what's there now</b>, and talk about <b>what comes next</b>. The Scrum Guide says explicitly that it's a <i>working session</i> and shouldn't be limited to a presentation.</p>
`
    },
    {
      heading: 'This is how it goes well',
      html: `
<ol><li><b>The goal,</b> and whether we reached it. One honest sentence.</li><li><b>Only what's finished</b> (Definition of Done). No slides, no "imagine that here ...".</li><li><b>The others do it.</b> Hand over the tablet: "Please order a fern."</li><li><b>What has changed around us?</b> The festival, a new competitor, less money.</li><li><b>What does this mean for the backlog?</b> At the end, it's in a different order than before. If it never is, something's wrong.</li></ol>
`,
      tip: 'Invite one real customer to every review. A single one is enough, and the whole room talks differently.'
    }
  ],
  exercises: [
    {
      id: 'sprint-review-1',
      title: 'Nobody comes',
      instructions: `<p>For three sprints, only the team has been at the review. Rosa: "I've got no time." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask what she\'d need to know in order to decide something, make it 25 minutes, and begin with exactly that.', why: 'People come when something happens that changes with them being there.' },
      { text: 'Drop it.', why: 'Then nobody will notice that you\'re running in the wrong direction.' },
      { text: 'Write a report instead.', why: 'That\'s a one-way street.' },
      { text: 'Hold it among yourselves.', why: 'Then you\'re showing yourselves what you already know.' }
    ],
      answer: 0
    },
    {
      id: 'sprint-review-2',
      title: 'A good review',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Repeat the goal, and say honestly whether it was reached', 'Hand over what\'s finished and watch people use it', 'Ask: what has changed around us?', 'Move the backlog together', 'Say what the next goal will probably be']
    }
  ],
  quiz: [
    { q: 'What is shown in the Sprint Review?', options: ['Everything somebody has worked on', 'Only what is finished according to the Definition of Done', 'Slides with the plan', 'The best parts'], answer: 1, explain: 'What\'s unfinished is named, not shown.' },
    { q: 'How can you tell that a review was good?', options: ['There was applause', 'It was short', 'The Product Backlog looks different afterwards', 'Everybody was there'], answer: 2, explain: 'What was learned has changed the order.' },
    { q: 'Who should hold the tablet?', options: ['The Developer who built it', 'The Scrum Master', 'Somebody who\'s going to use it', 'Nobody, a screen is better'], answer: 2, explain: 'Watching others use it teaches you the most.' }
  ],
  project:
  {
    id: 'sprint-review-p',
    title: 'Your review',
    instructions: `<p>Prepare a review for a project of yours: 30 minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who comes? At least one person who uses it', placeholder: '...', rows: 4 }, { label: '2. The goal and what\'s finished (only that!)', placeholder: '...', rows: 4 }, { label: '3. The task you give somebody', placeholder: '...', rows: 4 }, { label: '4. Which decision do you need at the end?', placeholder: '...', rows: 4 }],
    checklist: ['There is something to touch, no slides', 'What\'s unfinished is named, not shown', 'At the end, something in the order can change'],
    model: `<p><b>Who:</b> my two neighbours, who are to use the shared tool shed, and the caretaker.</p>
<p><b>Goal:</b> "Everybody finds a tool and brings it back." Finished: shelves with outlines, the list on the door. Not finished: the lock.</p>
<p><b>Task:</b> "Please fetch the drill, and act as if you were lending it out."</p>
<p><b>Decision:</b> Do we need a key or a code?</p>
<p><b>(Afterwards:</b> Mr Berg looked for the light switch for two minutes. That's now at the top.)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
