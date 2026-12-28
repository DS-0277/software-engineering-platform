window.LESSONS.push({
  id: 'keeping-current',
  title: 'Keeping parts current',
  summary: 'Upgrades, end of support, and why small steps hurt less.',
  sections: [
    {
      heading: '240 parts that aren\'t yours',
      html: `
<p>Plant Clinic itself is 30,000 lines. The libraries it uses are over a million. They get repaired, improved, and one day <b>given up</b>. Each part has a date from which nobody closes security holes any more: the <b>end of support</b>, or end of life (EOL).</p>
<p>Checked in December 2026:</p>
<p>Part | Supported until Node.js 26 (long-term version, LTS) | April 2029 PostgreSQL 18 | November 2030, each version gets five years .NET 10 (LTS) | November 2028 Windows 10 | Extra security updates for private customers until 12 October 2027 iOS, Android | About once a year, the stores ask for newer building blocks</p>
<p>From version 27 on, Node.js brings out one large version a year, and each becomes an LTS version with about three years in total. Look these dates up yourself, for example at <i>endoflife.date</i>. They do move.</p>
`
    },
    {
      heading: 'The rhythm',
      html: `
<ul><li><b>Every week, by itself:</b> a tool (Renovate, Dependabot) suggests small updates. Your tests say whether they fit</li><li><b>Security holes:</b> at once, within days (Lesson 18.4)</li><li><b>Wait a few days with brand new versions.</b> Faulty or hijacked packages are often noticed within the first days</li><li><b>Large jumps:</b> once or twice a year, planned, one part at a time</li><li><b>Read the notes</b> on what changes. Many tools have small programs that do the changes for you (<i>codemods</i>)</li></ul>
<p><b>LTS or the newest?</b> For the base (Node.js, database, system): the long-term version. For tools that only you use: newer is fine.</p>
`,
      tip: 'Four years without updating isn\'t four times the work of one year, but more like ten times. You have to climb over every step in between, and the instructions for the first ones have long since disappeared.'
    }
  ],
  exercises: [
    {
      id: 'keeping-current-1',
      title: 'The updating tool suggests 34 updates on Monday',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Switch it off, it\'s annoying', why: 'In a year, it\'ll be 400.' },
      { text: 'Only security updates, never anything else', why: 'Then one day a security update will need the version that you skipped.' },
      { text: 'Accept them all, the tests are green', why: 'Do your tests look at the invoices too?' },
      { text: 'Bundle the small ones, let the tests run, look at the two large ones separately', why: '32 in ten minutes. The two get a ticket.' }
    ],
      answer: 3
    },
    {
      id: 'keeping-current-2',
      title: 'When do you update this?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['At once', 'Every week', 'Planned'],
      items: [
      { text: 'Known hole in the package for uploading photos, attackers are using it', bucket: 'At once', why: 'Days, not weeks' },
      { text: 'The date library, from 4.1.2 to 4.1.3', bucket: 'Every week', why: 'Small, the tests look after it' },
      { text: 'Database from version 18 to 19', bucket: 'Planned', why: 'With a rehearsal and a way back' },
      { text: 'A stolen key was found in a package that you use', bucket: 'At once', why: 'Also exchange your own keys' },
      { text: 'React Native, two versions on, with changes for old phones', bucket: 'Planned', why: 'One ticket, one week' },
      { text: 'The formatter, a small version', bucket: 'Every week', why: 'Nobody notices it' }
    ]
    }
  ],
  quiz: [
    { q: 'What does LTS mean?', options: ['Latest and thinnest software', 'A version that gets repairs for a long time', 'A version for experts'], answer: 1, explain: 'Long-term support. The right thing for the base of a product.' },
    { q: 'Why small updates often, instead of a big one rarely?', options: ['Each step is small, easy to test, and easy to undo', 'Because big ones are forbidden', 'So that there\'s something to do'], answer: 0, explain: 'Four years at once aren\'t four times as much, but far more.' },
    { q: 'A part reaches its end of support. What does that mean?', options: ['It stops running on that day', 'It becomes free', 'It keeps running, but nobody closes new holes any more'], answer: 2, explain: 'That\'s what makes it dangerous: you don\'t notice anything.' }
  ],
  project:
  {
    id: 'keeping-current-p',
    title: 'Your support calendar',
    instructions: `<p>Put together a list for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five most important parts, with their versions', placeholder: '...', rows: 4 }, { label: '2. Until when is each one supported? Where did you look?', placeholder: '...', rows: 4 }, { label: '3. Which one is due first?', placeholder: '...', rows: 4 }, { label: '4. How do you hear about security holes?', placeholder: '...', rows: 4 }, { label: '5. Your rhythm: what every week, what every year?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve looked up all the dates, today', 'The first jump is in the calendar', 'Somebody hears about holes, even on holiday'],
    model: `<p><b>Parts:</b> Python 3.13, Django 5.2 (LTS), SQLite, Debian on the laptop, the printer driver.</p>
<p><b>Until:</b> Python: October 2029. Django 5.2: April 2028. Debian: about five years with LTS. Looked up on their own pages.</p>
<p><b>First:</b> Django, spring 2028.</p>
<p><b>Holes:</b> Django's mailing list, to me and to Karl.</p>
<p><b>Rhythm:</b> first Monday of the month: updates and a copy. Once a year: large jumps, in July, when it's quiet.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
