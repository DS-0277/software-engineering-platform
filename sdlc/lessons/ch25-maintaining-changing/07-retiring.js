window.LESSONS.push({
  id: 'retiring',
  title: 'Retiring a product, and migration tools',
  summary: 'Saying goodbye properly, and what helps with moving.',
  sections: [
    {
      heading: 'An end is part of it',
      html: `
<p>Omar's order program is empty. All parts have moved. Just pull the plug? Four people still have something in it: the bookkeeper, the tax office, a supplier with an interface, and Tess, who prints a list from it every Friday. Nobody had known about the list.</p>
<p><b>The last phase</b> needs a plan just like the first:</p>
<ul><li><b>Who still uses it?</b> Look in the log, don't just ask. Then ask as well</li><li><b>Announce it early</b>, with a date and an alternative. For an API, better six months than six weeks</li><li><b>Data:</b> what has to be kept, for how long, in which format? What has to be deleted?</li><li><b>Contracts:</b> licences, hosting, domains, notice periods. Otherwise you'll still be paying in three years</li><li><b>Scream test:</b> switch it off for an hour, announced. Who calls?</li><li><b>Then really off:</b> accounts, keys, machines, backups after their time</li><li><b>Say thank you.</b> It did its work for thirteen years</li></ul>
`
    },
    {
      heading: 'Tools for moving',
      html: `
<p>Job | Tools (examples) Changing tables step by step | Flyway, Liquibase, or what your framework brings along (Prisma, Django, EF Core) Large tables without locking them | gh-ost for MySQL, pgroll for PostgreSQL Data from one database to another | pgloader, AWS DMS and the services of other clouds, Debezium for "everything that changes, at once" Rewriting code | Codemods (jscodeshift, OpenRewrite for Java), AI assistants under supervision Dividing traffic | A proxy such as nginx or Envoy, or the host's own routing Updating libraries | Renovate, Dependabot</p>
<p><b>How to choose:</b> how much is it, how long may it stand still, and does it run once or for ever? For 4,000 orders, a script of 60 lines is the best tool in the world.</p>
`,
      tip: 'Write two lines at the top of every new project: "When would we switch this off? How do we get the data out?" It sounds sad. It leads to better decisions.'
    }
  ],
  exercises: [
    {
      id: 'retiring-1',
      title: 'What happens to it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Keep', 'Delete', 'Hand over'],
      items: [
      { text: 'Invoices from the last ten years', bucket: 'Keep', why: 'The law wants it' },
      { text: 'Private addresses from 2016 without a reason', bucket: 'Delete', why: 'Data protection wants it' },
      { text: 'The way in which prices were calculated, one page', bucket: 'Keep', why: 'Somebody will ask' },
      { text: 'The program\'s password for the payment service', bucket: 'Delete', why: 'At once, and at the service too' },
      { text: 'The domain orders.fernandfield.example', bucket: 'Hand over', why: 'Otherwise somebody else will buy it' },
      { text: 'The list that Tess needs on Fridays', bucket: 'Hand over', why: 'Now in the new system' }
    ]
    }
  ],
  quiz: [
    { q: 'How do you find out who still uses an old system?', options: ['You ask around during a break', 'You look in the log, and then ask as well', 'You switch it off and don\'t answer the phone'], answer: 1, explain: 'Tess\'s list wasn\'t in any document.' },
    { q: 'What\'s a scream test?', options: ['You switch something off briefly, announced, and see who misses it', 'A load test with a microphone', 'A test of the alarm'], answer: 0, explain: 'Short, announced, and can be undone at once.' },
    { q: 'Which tool do you take for moving 4,000 orders once?', options: ['The largest cloud service', 'Retype them by hand', 'A small script that you rehearse and that counts afterwards'], answer: 2, explain: 'The amount and the number of runs decide.' }
  ],
  project:
  {
    id: 'retiring-p',
    title: 'A dignified end',
    instructions: `<p>Choose something that you'd like to switch off: a program, a page, a subscription.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who still uses it? How do you know?', placeholder: '...', rows: 4 }, { label: '2. What do you tell them, when, and what is there instead?', placeholder: '...', rows: 4 }, { label: '3. Data: keep, delete, hand over?', placeholder: '...', rows: 4 }, { label: '4. Contracts and costs, with dates', placeholder: '...', rows: 4 }, { label: '5. The rehearsal, and what\'s cleared away afterwards', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve looked in the log, or counted', 'Nobody loses anything without knowing it', 'All keys and accounts are on the list'],
    model: `<p><b>What:</b> the old spreadsheet with the members.</p>
<p><b>Who:</b> Ana, Tom, and, as it turned out, the treasurer's nephew.</p>
<p><b>Tell:</b> at the meeting in June, the end is in September.</p>
<p><b>Data:</b> a printout for the folder, members who left before 2020 are deleted.</p>
<p><b>Costs:</b> none. But three copies on three laptops.</p>
<p><b>Rehearsal:</b> renamed the file for a week. The nephew called.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
