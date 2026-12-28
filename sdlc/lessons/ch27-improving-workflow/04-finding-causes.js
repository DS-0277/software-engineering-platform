window.LESSONS.push({
  id: 'finding-causes',
  title: 'Finding causes',
  summary: 'A blame-free review: how did it make sense at the time?',
  sections: [
    {
      heading: '"Jonas forgot it" isn\'t a cause',
      html: `
<p>Back to Saturday, 29 May: nobody could book for eleven minutes. Easy: Jonas had forgotten a column. If that's the cause, then the solution is "Jonas has to be more careful". And in July, Priya forgets one.</p>
<p>A <b>blameless postmortem</b> takes something else for granted: <i>everybody wanted to do a good job, and with what they knew, it made sense.</i> So the question isn't "Who?" but "<b>How was it possible?</b>" How could a missing column get all the way to the customers?</p>
<p>This isn't about being nice. It's about <b>getting to know the truth</b>. Whoever has to be afraid tells you half of it.</p>
`
    },
    {
      heading: 'What\'s in it',
      html: `
<ol><li><b>What happened?</b> Times, without judging</li><li><b>Who was affected, and how badly?</b></li><li><b>What helped?</b> That's part of it, too</li><li><b>What made it possible?</b> Nearly always several things</li><li><b>What do we change?</b> At most three points, each with a name and a date. Best something that makes it <i>impossible</i>, rather than something you have to <i>remember</i></li></ol>
<p>The <b>five whys</b> help you to go deeper. But careful: real accidents rarely have a single root. Three gaps happened to lie one behind the other. Close at least two.</p>
`,
      tip: 'Write the report so that Jonas can show it to his mother. Roles instead of names: "the person who deployed it". And let everybody in the company read it: other teams have the same gap.'
    }
  ],
  exercises: [
    {
      id: 'finding-causes-1',
      title: 'Does the measure really help?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Helps', 'Hardly helps'],
      items: [
      { text: 'The pipeline tries out the change on a copy of the live tables', bucket: 'Helps', why: 'Makes the fault nearly impossible' },
      { text: '"Everybody has to be more careful"', bucket: 'Hardly helps', why: 'Everybody was careful' },
      { text: 'The button for going back is now on the start page of the control room', bucket: 'Helps', why: 'Next time, it\'ll only take four minutes' },
      { text: 'One more line in the 40-page handbook', bucket: 'Hardly helps', why: 'Nobody reads page 31 at 20:45' },
      { text: 'Dangerous commands ask for the name of the database first', bucket: 'Helps', why: 'Makes you stop at the right moment' },
      { text: 'One more signature by Mira', bucket: 'Hardly helps', why: 'She can\'t see the missing column either' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "blameless" mean?', options: ['Nobody\'s responsible for anything', 'You ask how it was possible, instead of who\'s to blame', 'Mistakes are kept secret'], answer: 1, explain: 'That way, you get to know what really happened.' },
    { q: 'Which measure is the strongest?', options: ['A reminder', 'A promise', 'One that makes the mistake impossible'], answer: 2, explain: 'Whatever has to be remembered will be forgotten.' },
    { q: 'Why also ask what helped?', options: ['So that what worked stays, and is strengthened', 'To be polite', 'To make the meeting longer'], answer: 0, explain: 'Eleven minutes weren\'t luck.' }
  ],
  project:
  {
    id: 'finding-causes-p',
    title: 'Your own incident',
    instructions: `<p>Take something that went wrong. Big or small, at work or in the kitchen.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The timeline, without judging', placeholder: '...', rows: 4 }, { label: '2. What made it look right at the time?', placeholder: '...', rows: 4 }, { label: '3. At least three things that made it possible', placeholder: '...', rows: 4 }, { label: '4. What helped, or stopped it from getting worse?', placeholder: '...', rows: 4 }, { label: '5. At most three measures, with name and date', placeholder: '...', rows: 4 }],
    checklist: ['There\'s no "should have been more careful" in it', 'One of the measures makes the mistake impossible, or at least difficult', 'Whoever was involved has read it and agrees'],
    model: `<p><b>Timeline:</b> Saturday, 11:20. The same saw was lent out twice. 11:40, two people at the counter, one saw.</p>
<p><b>Looked right:</b> the page still said "free", because Karl had opened it at 11:00.</p>
<p><b>Made it possible:</b> page doesn't refresh; two people at two computers; the button doesn't check again.</p>
<p><b>Helped:</b> Tom had a saw of his own in the car.</p>
<p><b>Measures:</b> the button checks again (me, Monday). A test with two people (me, Monday).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
