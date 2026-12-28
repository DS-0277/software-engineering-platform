window.LESSONS.push({
  id: 'endurance-scalability',
  title: 'Endurance and scalability testing',
  summary: 'Problems that need days to appear, and whether adding machines helps.',
  sections: [
    {
      heading: 'Some faults have patience',
      html: `
<p>On Monday everything's fast. On Thursday it's slow. On Friday night it stops. After a restart, everything's fine, until next Thursday.</p>
<p>An <b>endurance test</b> (soak test) lets the system run for a long time under normal load, a night, a weekend, and looks at whether anything <b>creeps</b>:</p>
<ul><li><b>Memory</b> that is never given back (memory leak)</li><li><b>Connections</b> to the database that stay open</li><li><b>Disk</b> that fills up with logs or photos</li><li><b>Numbers</b> that become too large, certificates that run out</li></ul>
`
    },
    {
      heading: 'Does adding machines help?',
      html: `
<p><b>Scalability testing</b> asks: what happens if you give it more? With <b>one</b> machine it manages 100 requests a second. With two: 200? Usually less, 180. With eight: perhaps 260. Then something that all of them share holds them up: nearly always the database.</p>
<ul><li><b>Larger</b> (scale up): one stronger machine. Simple, but there's an end to it.</li><li><b>More</b> (scale out): several next to each other. Needs a program that doesn't remember anything itself (Lesson 10.3).</li></ul>
<p>So measure with 1, 2 and 4 machines. If the line bends early, more machines are money thrown away.</p>
`,
      tip: 'Look at memory after 1 hour, 8 hours and 24 hours. One number says nothing. Three show a direction.'
    }
  ],
  exercises: [
    {
      id: 'endurance-scalability-1',
      title: 'What creeps here?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Memory', 'Disk', 'Connections'],
      items: [
      { text: 'After each photo, 2 MB stay behind', bucket: 'Memory', why: '300 photos a week.' },
      { text: 'The log grows by 1 GB a day', bucket: 'Disk', why: 'Nobody deletes it.' },
      { text: 'After every error, one connection to the database stays open', bucket: 'Connections', why: 'At 100, nothing works.' },
      { text: 'A list remembers every visitor and forgets nobody', bucket: 'Memory', why: 'A classic.' },
      { text: 'Backups are never thrown away', bucket: 'Disk', why: 'Until the backup fails because of it.' },
      { text: '"Too many clients" on Friday evening', bucket: 'Connections', why: 'That\'s what the message is called.' }
    ]
    },
    {
      id: 'endurance-scalability-2',
      title: 'Restart every night',
      instructions: `<p>Kofi has set up a restart for 3:00 every night. "Then it never gets full." Is that good?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, solved', why: 'Until a rush of visitors shortens the week to one day.' },
      { text: 'As a plaster for this week, yes. But find the leak, and measure whether it\'s growing', why: 'Otherwise nobody notices when the nights aren\'t enough any more.' },
      { text: 'No, never restart anything', why: 'And until then?' },
      { text: 'Buy more memory', why: 'Then it happens on Sunday instead of on Friday.' }
    ],
      answer: 1,
      explain: 'A plaster is all right as long as everybody knows that there\'s a wound underneath.'
    }
  ],
  quiz: [
    { q: 'What does an endurance test find?', options: ['Problems that grow slowly, such as a memory leak', 'Spelling mistakes', 'The highest number of visitors'], answer: 0, explain: 'That\'s why it runs for hours or days.' },
    { q: 'Two machines manage 180% of one, eight only 260%. Why?', options: ['The machines are broken', 'They share something that can\'t keep up, usually the database', 'Eight is an unlucky number'], answer: 1, explain: 'Measure before you buy.' },
    { q: 'A nightly restart hides a leak. What\'s still missing?', options: ['A second restart', 'Nothing', 'Finding the cause and watching whether it grows'], answer: 2, explain: 'The plaster isn\'t the cure.' }
  ],
  project:
  {
    id: 'endurance-scalability-p',
    title: 'What creeps in your product?',
    instructions: `<p>Go looking for things that grow slowly, before they're full.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What gets more every day: data, files, logs, memory?', placeholder: '...', rows: 4 }, { label: '2. How much per day? Until when is there enough room?', placeholder: '...', rows: 4 }, { label: '3. Which dates run out: certificates, licences, domain?', placeholder: '...', rows: 4 }, { label: '4. How would you test one night?', placeholder: '...', rows: 4 }, { label: '5. If twice as many people came: what would you enlarge first?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a calculated date', 'Somebody is warned before that date', 'The first one to give in is known'],
    model: `<p><b>More:</b> photos of tools, 3 MB each, ten a month. Logs.</p>
<p><b>Room:</b> 5 GB, 2 used. Logs 20 MB a day: <b>full in 150 days!</b> Now they're deleted after 14.</p>
<p><b>Dates:</b> domain in March (whose card pays for it?).</p>
<p><b>One night:</b> a small program borrows and returns 5,000 times.</p>
<p><b>First:</b> nothing. 60 members.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
