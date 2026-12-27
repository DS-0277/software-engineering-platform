window.LESSONS.push({
  id: 'rescuing-a-project',
  title: 'Rescuing a project',
  summary: 'Stop, look, replan and rebuild trust.',
  sections: [
    {
      heading: 'Day one',
      html: `
<p>You're being asked to take over a project that's seven weeks late. Everybody's tired. Everybody explains to you who's to blame. What do you do?</p>
<p><b>Not:</b> work faster. That's what they've been trying for seven weeks.</p>
<ol><li><b>Stop</b> (one to three days). Hardly anything goes on. That takes courage, and that's why you agree on it with the sponsor before you say yes.</li><li><b>Look.</b> What's <i>really</i> finished? Touch it, test it. What's blocked? Talk to each person alone. Listen, no blaming.</li><li><b>Replan</b> from today. Not "how do we catch up?" but "what is still possible, and what matters most?" Cut scope. Ranges instead of wishes.</li><li><b>Agree anew.</b> One conversation with the sponsor, with the truth, options, a new baseline.</li><li><b>Deliver something small, soon.</b> Within two weeks, something that everybody can see. Trust comes back through kept promises and in no other way.</li></ol>
`
    },
    {
      heading: 'Brooks\'s law',
      html: `
<p>> "Adding manpower to a late software project makes it later." Fred Brooks, 1975</p>
<p>New people have to be trained, by exactly those who have no time. That's not always so (four people can carry boxes faster than two), but almost always in work that needs a lot of knowledge.</p>
`,
      tip: 'Before you take over, ask three things: <i>May I stop for a few days? May I cut scope? Will I get the truth to the top without going through three levels?</i> If one\'s a no, then negotiate that first.'
    }
  ],
  exercises: [
    {
      id: 'rescuing-a-project-1',
      title: 'The rescue',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Agree with the sponsor on what you may do', 'Stop new work for a short time', 'Look at what\'s really finished', 'Make a new plan from today, with less scope', 'Agree on a new baseline', 'Deliver something small on the promised day']
    },
    {
      id: 'rescuing-a-project-2',
      title: '"We only need more people"',
      instructions: `<p>Seven weeks late. The head of department offers you five new people. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No."', why: 'He wants to help. Tell him with what.' },
      { text: '"Ten would be better."', why: 'See Brooks.' },
      { text: '"Yes, thank you!"', why: 'In three weeks they\'ll know where the coffee machine is.' },
      { text: '"Two things would help me more: less scope, and somebody who takes the support calls off the team."', why: 'That gives time back at once, without any training.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'You take over a project that\'s weeks behind. What do you do first?', options: ['Order overtime', 'Bring in more people', 'Stop briefly and look at what\'s really finished', 'Look for the person to blame'], answer: 2, explain: 'Then a plan from today on.' },
    { q: 'What does Brooks\'s law say?', options: ['More people, more speed', 'More people make a late software project later still', 'Small teams are more expensive', 'Work expands to fill the time'], answer: 1, explain: 'Because of the training and the coordination.' },
    { q: 'How does lost trust come back?', options: ['With a good presentation', 'With an apology', 'With small promises that you keep, one after the other', 'By itself, after a while'], answer: 2, explain: 'That\'s why something small has to come soon.' }
  ],
  project:
  {
    id: 'rescuing-a-project-p',
    title: 'Rescue something of yours',
    instructions: `<p>Something that's stuck: a course, a shelf, a friendship by letter.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Look honestly: what\'s really finished?', placeholder: '...', rows: 4 }, { label: '2. What do you leave out, without the main thing suffering?', placeholder: '...', rows: 4 }, { label: '3. The new date, as a range', placeholder: '...', rows: 4 }, { label: '4. The small visible piece in the next few days', placeholder: '...', rows: 4 }],
    checklist: ['I haven\'t written down any excuses', 'Something\'s been cut', 'The first piece is finished within a week'],
    model: `<p><b>The guest room,</b> begun in January, now it's a storage room with a bed in it.</p>
<p><b>Really finished:</b> the wall. Not the floor, not the lamp, not the curtains. "Almost everything" was one of four.</p>
<p><b>Leave out:</b> the new floor. The old one's fine, with a carpet on it.</p>
<p><b>New date:</b> between 20 May and 5 June. My sister's coming on the 10th.</p>
<p><b>Small piece:</b> this evening, all the boxes go out into the cellar. Then you can see a room.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
