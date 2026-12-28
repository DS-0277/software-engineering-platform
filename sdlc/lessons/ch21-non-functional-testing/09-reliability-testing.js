window.LESSONS.push({
  id: 'reliability-testing',
  title: 'Reliability testing',
  summary: 'Running without failure, recovering, and restoring a backup.',
  sections: [
    {
      heading: 'It will break. And then?',
      html: `
<p>Two numbers describe how reliable something is:</p>
<ul><li><b>How rarely</b> does it fail? (mean time between failures, MTBF)</li><li><b>How quickly</b> is it back? (mean time to recovery, MTTR)</li></ul>
<p>For small teams, the second is nearly always cheaper to improve. You can't prevent a disk from dying. But you can be back in five minutes.</p>
<p><b>Reliability testing</b> means: break it <b>on purpose</b>, calmly, on a Tuesday morning, on staging. And then watch the clock.</p>
`
    },
    {
      heading: 'Three exercises',
      html: `
<ol><li><b>A part dies.</b> Stop one of the two containers. Do visitors notice?</li><li><b>Something outside is missing.</b> Block the payment service. Can people still see their visits? Is there a clear sentence?</li><li><b>Restore the backup.</b> On an empty machine, with nothing but the instructions. How long does it take? How old are the data?</li></ol>
<p>> <b>A backup that has never been restored isn't a backup. It's a hope.</b></p>
<p>The two numbers from Lesson 13.4: at most <b>one hour</b> of data lost (RPO), back within <b>four hours</b> (RTO). Only the exercise shows whether that's true. In the first one, at Little Oak, it took 6 hours 20: the key for the backup was on the machine that was supposed to have burned down.</p>
`,
      tip: 'Let somebody do the restore who has <b>never</b> done it before, only with the instructions. Kofi may watch, but not say anything. Everything they get stuck on is a gap in the instructions.'
    }
  ],
  exercises: [
    {
      id: 'reliability-testing-1',
      title: 'How rarely, or how quickly?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['How rarely', 'How quickly'],
      items: [
      { text: 'Two power supplies instead of one', bucket: 'How rarely', why: 'One may die.' },
      { text: 'Instructions for the restore, practised every quarter', bucket: 'How quickly', why: 'Back in 40 minutes.' },
      { text: 'A warning on the phone after 2 minutes', bucket: 'How quickly', why: 'You find out before the customers do.' },
      { text: 'Tests before every release', bucket: 'How rarely', why: 'Fewer faults of our own.' },
      { text: 'Going back to the previous version with one command', bucket: 'How quickly', why: 'One minute instead of one hour.' },
      { text: 'Two containers side by side', bucket: 'How rarely', why: 'One failure isn\'t noticed at all.' }
    ]
    },
    {
      id: 'reliability-testing-2',
      title: 'The backup is green',
      instructions: `<p>Every night at 3:00: "Backup successful." For two years. Rosa asks whether that's safe. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We could make two backups."', why: 'Then you hope twice.' },
      { text: '"The host will take care of it."', why: 'Is that in the contract?' },
      { text: '"Yes, it\'s green."', why: 'What exactly is green?' },
      { text: '"I don\'t know yet. On Tuesday we\'ll restore it on an empty machine, then I\'ll know, and I\'ll tell you how long it takes."', why: 'The only proof.' }
    ],
      answer: 3,
      explain: '"Successful" only means: a file was written. Whether it\'s any good is shown by restoring it.'
    }
  ],
  quiz: [
    { q: 'What does MTTR mean?', options: ['How long a machine lives', 'How long it takes on average until it works again', 'How many people work on it'], answer: 1, explain: 'For small teams, this number is the cheapest to improve.' },
    { q: 'When do you know that a backup works?', options: ['When it has been restored on an empty machine', 'When it says "successful"', 'When it\'s large'], answer: 0, explain: 'Until then, it\'s a hope.' },
    { q: 'Who should carry out the exercise?', options: ['Always the person who built it', 'Nobody', 'Somebody who has never done it, using only the instructions'], answer: 2, explain: 'That\'s how you find the gaps.' }
  ],
  project:
  {
    id: 'reliability-testing-p',
    title: 'Pull your plug',
    instructions: `<p>Plan three exercises, and carry out at least one: with your product, or with your own photos and documents.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things that could fail', placeholder: '...', rows: 4 }, { label: '2. What should happen in each case?', placeholder: '...', rows: 4 }, { label: '3. The restore: steps', placeholder: '...', rows: 4 }, { label: '4. Carried out on ...: how long did it take? How old were the data?', placeholder: '...', rows: 4 }, { label: '5. Where did it get stuck, and what\'s better now?', placeholder: '...', rows: 4 }],
    checklist: ['Something has really been restored', 'I\'ve used a clock', 'The instructions have become better'],
    model: `<p><b>Fail:</b> the host. The table of members. Tom's laptop.</p>
<p><b>Should:</b> at most one day lost, back on the same weekend.</p>
<p><b>Restore:</b> new machine, fetch code, load backup, change the address.</p>
<p><b>Done on</b> Sunday: 2 hours 10. Data were 9 hours old.</p>
<p><b>Stuck:</b> the password for the backup was in Tom's head. It's now in the safe, and Ana can get to it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
