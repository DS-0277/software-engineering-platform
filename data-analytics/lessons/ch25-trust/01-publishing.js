window.LESSONS.push({
  id: 'publishing',
  title: 'Publishing a report',
  summary: 'Workspaces, apps, refresh, gateways, alerts.',
  sections: [
    {
      heading: 'From your computer to everyone',
      html: `
<p>A report on your computer helps nobody. <b>Publishing</b> puts it on a server, and others open it in the browser. In Power BI, this server is called the <b>Power BI service</b> (app.powerbi.com), with Tableau it is Tableau Cloud or your own Tableau Server (Lesson 23.4).</p>
<p>Three places, and it pays to keep them apart:</p>
<div class="tbl"><table><tr><th>Place</th><th>What is in it</th><th>Who gets in</th></tr><tr><td><b>Workshop</b> (a workspace)</td><td>drafts, model, experiments</td><td>the people who build</td></tr><tr><td><b>Shop window</b> (an app)</td><td>finished reports, tidy, with names everybody understands</td><td>the readers</td></tr><tr><td><b>Store</b> (the model)</td><td>tables, relationships, measures</td><td>nobody directly, the reports read from it</td></tr></table></div>
<p>Whoever shares the workshop will one day get a call: "The numbers have been jumping since this morning!" You were just trying something out.</p>
`
    },
    {
      heading: 'How the data stays fresh',
      html: `
<p>The report contains a <b>copy</b> of the data (import mode, Lesson 18.6). It has to be renewed regularly:</p>
<ul><li><b>Scheduled refresh</b>: a timetable, such as daily at 6. With Power BI Pro up to <b>8 times a day</b>, with Premium per user or a paid capacity up to 48 times.</li><li>If the database stands in your own building, the cloud can't reach it. A <b>gateway</b> is a small program on a computer in your network that passes the data on. It has to be switched on at 6 o'clock. With Tableau, the same thing is called Tableau Bridge.</li><li><b>After four failures in a row</b>, Power BI switches the timetable off. The same happens if nobody opens the report for two months.</li></ul>
<p>That is why each report needs: a visible "Data as of", and a mail to <b>two</b> people if the refresh fails.</p>
`
    },
    {
      heading: 'Don\'t look, be told',
      html: `
<p>Nobody looks at 20 reports every day. An <b>alert</b> turns it around: "Tell me when the stock of clay pots falls below 50." A good alert has a limit that calls for an action, and someone who acts. Three mails a day that nobody reads are worse than none.</p>
<p><b>Subscriptions</b> send a page by mail at a fixed time, such as every Monday at 7. For some readers, this is the only way they'll ever see your report. That's fine.</p>
<div class="home-box"><b>In the real tool</b><p>Power BI: <b>Publish</b> in Power BI Desktop puts the report into a workspace. There you make an <b>app</b> of it, with <b>audiences</b> (Managers see other pages than the office). Alerts on a chart need a workspace with a paid Fabric capacity. Alerts on the tiles of a dashboard don't.</p><p>Tableau: <b>Server > Publish Workbook</b>, then a schedule for the extract. Alerts are found under <b>Watch > Alerts</b>.</p></div>
`,
      tip: 'Write the name of the person responsible on the first page. A report without an owner is nobody\'s, and in a year nobody knows whether it is still right.'
    }
  ],
  exercises: [
    {
      id: 'publishing-1',
      title: 'From the draft to the reader',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Build the draft in the workshop', 'Have the numbers checked by a second person', 'Set up the refresh, and see whether it works for three nights', 'Put it into the app, with a clear name', 'Tell the readers in three sentences what is new', 'After a month, look at the usage and remove what nobody opens']
    },
    {
      id: 'publishing-2',
      title: 'At eight in the morning',
      instructions: `<p>Rosa calls: "The report still says yesterday." You see: the refresh failed at 6:00, "gateway not reachable". What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait until tomorrow', why: 'The next failure is already on its way. After four, the timetable is switched off.' },
      { text: 'Build the report again', why: 'Nothing is broken in the report.' },
      { text: 'Refresh three more times', why: 'The gateway is still not reachable.' },
      { text: 'Tell the readers "Data as of yesterday, new numbers by 9:30", then see whether the computer with the gateway is running', why: 'First the message, then the repair.' }
    ],
      answer: 3,
      explain: 'A stale number isn\'t bad if everybody knows it is stale.'
    }
  ],
  quiz: [
    { q: 'Why do you separate workshop and shop window?', options: ['Because of the cost', 'So that readers don\'t see half-finished attempts', 'Because Rosa wants it', 'For the colours'], answer: 1, explain: 'Try things out in the workspace, read in the app.' },
    { q: 'What does a gateway do?', options: ['It makes the charts faster', 'It passes data from your own network on to the cloud service', 'It checks passwords', 'It stores the reports'], answer: 1, explain: 'It runs on a computer that has to be switched on.' },
    { q: 'What does a good alert contain?', options: ['All numbers', 'A limit, a person and what they do then', 'A red picture', 'A daily greeting'], answer: 1, explain: 'If nobody does anything, it is only noise.' }
  ],
  project:
  {
    id: 'publishing-p',
    title: 'The delivery plan',
    instructions: `<p>Fern & Field has three reports: the Monday page (Rosa), stock (Omar, daily), and the year-end numbers (Tess, once a year). The database runs on a computer in the office of Harbour Street, which is switched off at night.</p>
<p>Plan the operation.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Refresh: how often, when, for each report', placeholder: '...', rows: 4 }, { label: 'The office computer', placeholder: '...', rows: 4 }, { label: 'Who is told if something fails?', placeholder: '...', rows: 4 }, { label: 'One alert that really helps somebody', placeholder: '...', rows: 4 }, { label: 'What happens to the reports when you are on holiday?', placeholder: '...', rows: 4 }],
    checklist: ['The refresh fits the reading time, not "as often as possible"', 'The switched-off computer was noticed, and solved', 'Two people get the error mail', 'The alert has a limit, a person and an action'],
    model: `<p><b>Refresh:</b> Monday page: Mondays at 6:30. Stock: daily at 6:30 and at 14:00. Year end: by hand, once, and then locked.</p>
<p><b>Office computer:</b> the gateway needs a computer that never sleeps. Either a small one that stays on, or we move the database into the cloud. Until then, the refresh runs at 8:15, when Omar is in the office.</p>
<p><b>Error:</b> mail to me and to Omar.</p>
<p><b>Alert:</b> "Small clay pots below 50 pieces": mail to Omar, he reorders on the same day.</p>
<p><b>Holiday:</b> Tess has a page with three steps: where one sees the error, how to start the refresh, whom to call.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
