window.LESSONS.push({
  id: 'what-to-hand-over',
  title: 'What to hand over',
  summary: 'A personal map of trust.',
  sections: [
    {
      heading: 'Not "do I trust it?", but "with what?"',
      html: `
<p>You also trust your dentist, just not with your car. For agents, two questions are enough:</p>
<ol><li><b>How easily can I check it?</b> Tests, a glance, or only in six months?</li><li><b>How bad is it if it's wrong?</b> A shrug, or a call from the bank?</li></ol>
<div class="tbl"><table><tr><th></th><th>Mistake is harmless</th><th>Mistake is expensive</th></tr><tr><td><b>Easy to check</b></td><td>hand it over completely</td><td>hand it over, check everything</td></tr><tr><td><b>Hard to check</b></td><td>hand it over, take samples</td><td>do it yourself, the agent as a sparring partner</td></tr></table></div>
<p>And there's a third pile: <b>things you like doing.</b> You may keep them. Really. Nobody has to hand over what makes them happy.</p>
`
    },
    {
      heading: 'The map moves',
      html: `
<p>It's different for each person (what's easy for you to check depends on what you know), for each project, and over time. <b>It moves with experience, not with mood:</b> if something has gone well ten times under observation, it moves up a level. After an unpleasant surprise, it moves back down, and you ask: what check was missing?</p>
<p>What tends to stay with you: what gets built and for whom, when it's good enough, what one may do with people's data, and saying "I'm responsible".</p>
`
    }
  ],
  exercises: [
    {
      id: 'what-to-hand-over-1',
      title: 'It\'s gone well ten times',
      instructions: `<p>Database migrations by the agent: ten times right, each one read by you. What's next?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Still read each one, but let it prepare backup and rehearsal on its own', why: 'Move up one level, not three.' },
      { text: 'Do them yourself again', why: 'Why? It\'s worked.' },
      { text: 'Two agents check each other', why: 'Can help, but the decision stays with you.' },
      { text: 'Let them run without looking. Ten times out of ten is proof enough that nothing happens', why: 'The mistake\'s expensive, and in ten attempts, a rare one doesn\'t show up.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which two questions decide what you hand over?', options: ['How easy is it to check, and how bad is a mistake?', 'How long does it take, and what does it cost?', 'Which model, and which tool?'], answer: 0, explain: 'From these two, four fields arise.' },
    { q: 'Hard to check and expensive if it\'s wrong. What do you do?', options: ['Hand it over with a long brief', 'Do it yourself, with the agent as a sparring partner', 'Three agents vote'], answer: 1, explain: 'There, your judgement is the check.' },
    { q: 'Something has gone wrong unexpectedly. What do you do with the map?', options: ['Hand nothing over any more until a better model comes out next year', 'Nothing', 'Move this one thing back a level, and look for the missing check'], answer: 2, explain: 'With experience, not with mood.' }
  ],
  project:
  {
    id: 'what-to-hand-over-p',
    title: 'Your map',
    instructions: `<p>Draw it for your own work.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Hand over completely', placeholder: '...', rows: 4 }, { label: '2. Hand over, check everything', placeholder: '...', rows: 4 }, { label: '3. Hand over, take samples', placeholder: '...', rows: 4 }, { label: '4. Do it myself, with the agent as a sparring partner', placeholder: '...', rows: 4 }, { label: '5. Mine, because I like it', placeholder: '...', rows: 4 }],
    checklist: ['For each one it says how it\'s checked', 'There\'s a date for looking at it again'],
    model: `<p><b>Completely:</b> renaming, formatting, test data, scripts for one-time use.</p>
<p><b>Check everything:</b> sign-in, import, everything with members' data.</p>
<p><b>Samples:</b> texts for pictures, translations of old programmes.</p>
<p><b>Myself:</b> how the archive is structured. What we say to the members.</p>
<p><b>Mine:</b> the start page. I love it.</p>
<p><b>Again:</b> 1 March.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
