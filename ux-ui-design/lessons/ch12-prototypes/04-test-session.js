window.LESSONS.push({
  id: 'test-session',
  title: 'Running a session',
  summary: 'Thinking aloud, and not helping.',
  sections: [
    {
      heading: 'The most difficult skill: silence',
      html: `
<p>Henrik has been sitting in front of your prototype for 20 seconds. Henrik's finger is hovering above the wrong button. You know the right one. Everything in you wants to say: "Up there!"</p>
<p>Stay quiet. Count to ten. What happens now is what you're here for.</p>
`
    },
    {
      heading: 'The sequence',
      html: `
<ol><li><b>Welcome (5 min):</b> water, thanks, consent. "We're testing the design, not you."</li><li><b>Warm up (5 min):</b> "When did you last take the ferry?" An easy conversation.</li><li><b>Tasks (25 min):</b> one at a time, read aloud and handed over on a card.</li><li><b>Conversation (8 min):</b> "What was the most difficult thing?" "What did you expect there?"</li><li><b>Thanks (2 min):</b> the promised reward, and a real thank you.</li></ol>
<p><b>Two people</b> are ideal: one leads, one writes. Everyone else watches from another room and keeps quiet.</p>
`
    },
    {
      heading: 'Thinking aloud',
      html: `
<p>"Please say what you're thinking, looking for, expecting." Most people fall silent after two minutes. Then a small push is enough: "What's going through your mind?" No more.</p>
<div class="tbl"><table><tr><th>You want to say</th><th>Say this instead</th></tr><tr><td>"Click up there!"</td><td>nothing, or: "What are you looking for?"</td></tr><tr><td>"Yes, right!"</td><td>"Mhm." (With "right", they notice what you want.)</td></tr><tr><td>"Why did you do that?" (sounds like blame)</td><td>"What did you expect there?"</td></tr><tr><td>"It's not finished yet, sorry"</td><td>nothing</td></tr><tr><td>"Would you use that?"</td><td>"When did you last ...?"</td></tr></table></div>
`
    },
    {
      heading: 'Writing down what happened',
      html: `
<p>Write in the pattern <b>time, what, words</b>: "12:40, screen 2, looks for Rowan below, 'I thought that was advertising'". No interpretations, no solutions. A recording helps, but only with consent (Chapter 4), and <b>nobody ever watches it all again</b>. The notes are what counts.</p>
`,
      tip: 'Put your hands under your thighs. Seriously. Whoever doesn\'t point can\'t help.'
    }
  ],
  exercises: [
    {
      id: 'test-session-1',
      title: 'Observation or interpretation?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Observation', 'Interpretation'],
      items: [
      { text: '"Scrolls down three times and back up again"', bucket: 'Observation', why: 'You could have filmed it.' },
      { text: '"Doesn\'t like the design"', bucket: 'Interpretation', why: 'Did Henrik say that?' },
      { text: '"\'I thought that was advertising\'"', bucket: 'Observation', why: 'Word for word.' },
      { text: '"Is too old for touch screens"', bucket: 'Interpretation', why: 'Never write that.' },
      { text: '"Reaches for the glasses at screen 3"', bucket: 'Observation', why: 'A strong clue about the size of the letters.' },
      { text: '"Button must go to the top"', bucket: 'Interpretation', why: 'That\'s already a solution.' }
    ]
    },
    {
      id: 'test-session-2',
      title: 'The guests in the next room',
      instructions: `<p>Grace is watching and wants to come in and explain. What have you agreed beforehand?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Grace isn\'t allowed to watch', why: 'It\'s precisely Grace who should see it.' },
      { text: 'Grace may help if it takes too long', why: 'Then it\'s Grace\'s test.' },
      { text: 'Questions go on a sticky note, and at the end you ask the two best ones', why: 'Everybody\'s involved, nobody interferes.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Someone\'s looking in the wrong place. What do you do?', options: ['Wait, then ask what they\'re looking for', 'Point it out discreetly', 'Go on to the next task, in order to save them embarrassment'], answer: 0, explain: 'That\'s exactly the moment you came for.' },
    { q: 'Why don\'t you say "Right!"?', options: ['It sounds arrogant', 'Because the recording will be evaluated later by strangers', 'Because people then watch you instead of the screen'], answer: 2, explain: '"Mhm" is enough.' },
    { q: 'Which question is good after the test?', options: ['"Would you use that?"', '"What was the most difficult part?"', '"Did you like it, and would you recommend it to your friends and family?"'], answer: 1, explain: 'About the past and concrete, not about the future and polite.' }
  ],
  project:
  {
    id: 'test-session-p',
    title: 'Your first test',
    instructions: `<p>Run a test of 15 minutes with one person: your prototype or any app.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What was tested, with whom (no real name)?', placeholder: '...', rows: 4 }, { label: 'Three observations with time and words', placeholder: '...', rows: 4 }, { label: 'When did you want to help? What did you do?', placeholder: '...', rows: 4 }, { label: 'What did the person say about the most difficult moment?', placeholder: '...', rows: 4 }, { label: 'What will you do differently as the leader?', placeholder: '...', rows: 4 }],
    checklist: ['The person agreed beforehand', 'I kept quiet for at least 10 seconds once', 'My notes contain sentences word for word'],
    model: `<p><b>The bin sheet,</b> with a neighbour from next door.</p>
<p>"02:10 looks at the calendar below, not at the name above. 'Is that the current week?'" "04:30 turns the sheet over. 'Is there more on the back?'" "06:00 'And how do you know I've done it?'"</p>
<p><b>Wanted to help:</b> at 02:10. Counted up to eight. At seven, my neighbour found it.</p>
<p><b>Most difficult:</b> "Which week it is."</p>
<p><b>Differently:</b> ask fewer questions at once. I asked three in one breath.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
