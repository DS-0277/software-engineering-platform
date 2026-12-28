window.LESSONS.push({
  id: 'exploring',
  title: 'Exploring',
  summary: 'Testing without a script.',
  sections: [
    {
      heading: 'Looking for what nobody expected',
      html: `
<p>Written tests only find what somebody thought of. For everything else, there's <b>exploratory testing</b>: you learn, plan and test <b>at the same time</b>. That isn't clicking around at random. It has:</p>
<ul><li><b>A mission:</b> "Explore moving a visit, with a bad network, looking for lost data."</li><li><b>A time limit:</b> 30 to 90 minutes</li><li><b>Notes:</b> what did I do, what did I see, what's odd?</li><li><b>A talk afterwards:</b> what did you find, where should we look next?</li></ul>
<p>Some testing ideas for when you don't know what to do next: too fast, too slow, twice, backwards, interrupted, empty, huge, in another language, by two people at once, with the back button.</p>
`
    },
    {
      heading: 'From a find to a test',
      html: `
<p>Whatever you find while exploring gets an automatic test when it's been repaired. The exploring itself can't be automated. That's why testers won't be out of work: the machine repeats, the person discovers.</p>
`,
      tip: 'Record the screen while you explore. If something odd happens, you don\'t need to remember how you got there.'
    }
  ],
  exercises: [
    {
      id: 'exploring-1',
      title: 'Script or exploring?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Script', 'Exploring'],
      items: [
      { text: 'After every change: can customers still pay?', bucket: 'Script', why: 'The same thing, again and again. A task for the machine.' },
      { text: 'A brand-new function that nobody has ever used', bucket: 'Exploring', why: 'You don\'t know yet what could go wrong.' },
      { text: 'Customers say "it\'s somehow odd"', bucket: 'Exploring', why: 'Nobody can write a script for that.' },
      { text: 'The 12 cases from the contract', bucket: 'Script', why: 'They have to be provable.' },
      { text: 'The day before the plant fair, 60 minutes, five people', bucket: 'Exploring', why: 'Fresh eyes, different phones.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is exploratory testing?', options: ['Clicking at random', 'Learning, planning and testing at the same time, with a mission and a time limit', 'Going through a list'], answer: 1, explain: 'And with notes, so that somebody can repeat it.' },
    { q: 'You\'ve found a fault. Where do you go on looking?', options: ['Close to it', 'As far away as possible', 'Nowhere'], answer: 0, explain: 'Faults come in clusters.' },
    { q: 'What becomes of a find once it has been repaired?', options: ['Nothing', 'A reproach', 'An automatic test'], answer: 2, explain: 'The machine repeats, the person discovers.' }
  ],
  project:
  {
    id: 'exploring-p',
    title: 'Your 30 minutes',
    instructions: `<p>Choose an app, set a timer to 30 minutes, and explore.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Mission: "Explore ..., with ..., looking for ..."', placeholder: '...', rows: 4 }, { label: '2. Notes with times', placeholder: '...', rows: 4 }, { label: '3. What did you find? How can it be repeated?', placeholder: '...', rows: 4 }, { label: '4. What surprised you, without being a fault?', placeholder: '...', rows: 4 }, { label: '5. Where would you go on, and what did you leave out?', placeholder: '...', rows: 4 }],
    checklist: ['I kept to the time', 'Somebody else can repeat my find', 'I stayed near the first find'],
    model: `<p><b>Mission:</b> explore the bus app, without internet, looking for wrong times.</p>
<p><b>Notes:</b> 0:04 flight mode on. 0:06 still shows the 8:14. 0:09 changed the date to Sunday: still shows weekday times!</p>
<p><b>Found:</b> without internet, it shows the times from yesterday, without a word.</p>
<p><b>Surprised:</b> the line number is larger than the time.</p>
<p><b>Go on:</b> change of clocks. Left out: buying tickets.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
