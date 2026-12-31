window.LESSONS.push({
  id: 'web-or-app',
  title: 'Website, app, or both?',
  summary: 'What each can do for passengers.',
  sections: [
    {
      heading: '"We need an app!"',
      html: `
<p>"Everybody has an app," says Priya. Marek comes once a year. Will Marek download 80 megabytes for one trip, in the holiday flat's bad Wi-Fi? Leila travels twice a day. For Leila, one touch on the home screen is worth gold.</p>
<p>The question isn't "app or website?", but <b>"Who comes how often, and what do they need?"</b></p>
`
    },
    {
      heading: 'The comparison',
      html: `
<div class="tbl"><table><tr><th></th><th>Website</th><th>Installable website (PWA)</th><th>App from the store</th></tr><tr><td><b>Getting in</b></td><td>a link, at once</td><td>a link, then "Add to home screen"</td><td>search, download, open</td></tr><tr><td><b>Found by</b></td><td>search engine, QR code</td><td>the same</td><td>store, advertising</td></tr><tr><td><b>Offline</b></td><td>possible</td><td>good</td><td>very good</td></tr><tr><td><b>Messages</b></td><td>limited</td><td>yes (on the iPhone only once installed)</td><td>yes</td></tr><tr><td><b>Device</b> (Wallet, Bluetooth, widgets)</td><td>a little</td><td>a little more</td><td>everything</td></tr><tr><td><b>Update</b></td><td>at once for everybody</td><td>at once</td><td>review by the store, people have to update</td></tr><tr><td><b>Costs</b></td><td>one version</td><td>one version</td><td>one or two more</td></tr></table></div>
<p>(As of December 2026.) There are also very small apps without installation: <b>App Clips</b> (iPhone). And often, <b>Apple Wallet or Google Wallet</b> is enough: the ticket on the lock screen, offline, without an app of your own.</p>
`
    },
    {
      heading: 'What did Lantern Ferries decide?',
      html: `
<ol><li>The <b>website first,</b> good on the phone. All 1,100 passengers benefit.</li><li>The ticket goes into the <b>Wallet</b>.</li><li>The <b>app</b> only for regulars: ten-trip card, one touch, messages about cancellations.</li><li>No banner "Download our app!" over the page for people like Marek.</li></ol>
`,
      tip: 'Put a QR code on the pier. If it leads to a website, people can buy in 40 seconds. If it leads to the store, half of them turn back.'
    }
  ],
  exercises: [
    {
      id: 'web-or-app-1',
      title: 'Which way?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Website', 'App', 'Wallet'],
      items: [
      { text: 'Tourists looking for "ferry Tern"', bucket: 'Website', why: 'Found and used once.' },
      { text: 'Leila, twice a day, with messages', bucket: 'App', why: 'Daily.' },
      { text: 'Showing the ticket at the gate without a signal', bucket: 'Wallet', why: 'Without an app of your own.' },
      { text: 'The QR code at the bus stop', bucket: 'Website', why: 'One touch and you\'re there.' },
      { text: 'A widget with the next ferry on the home screen', bucket: 'App', why: 'Needs an app.' }
    ]
    },
    {
      id: 'web-or-app-2',
      title: '"Buy only in the app!" to raise the number of downloads',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The website sells everything too. The app has to be attractive through something of its own', why: 'Leila has reasons, Marek doesn\'t.' },
      { text: 'An extra fee on the website', why: 'Punishing people isn\'t an advantage of the app.' },
      { text: 'Good, then everybody has it', why: 'And Marek doesn\'t have a ticket.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Marek comes once a year. What\'s best?', options: ['An app with many functions', 'A website that works well on the phone', 'An app with a tutorial, since people who come rarely forget how it works'], answer: 1, explain: 'A link, and in you go.' },
    { q: 'When does an app of your own pay off?', options: ['With daily use, messages and special functions of the device', 'When the competition has one', 'As soon as there\'s enough money left in the budget at the end of the year'], answer: 0, explain: 'Leila, not Marek.' },
    { q: 'How does the ticket get to the lock screen without an app?', options: ['As a photo of the screen', 'By text message every morning', 'Through Apple Wallet or Google Wallet'], answer: 2, explain: 'It works offline, too.' }
  ],
  project:
  {
    id: 'web-or-app-p',
    title: 'Your decision',
    instructions: `<p>Website, installable website, app, or several: decide for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who comes how often?', placeholder: '...', rows: 4 }, { label: 'What needs the device (offline, messages, camera, widget)?', placeholder: '...', rows: 4 }, { label: 'How do people find it for the first time?', placeholder: '...', rows: 4 }, { label: 'Your decision and the most important reason', placeholder: '...', rows: 4 }, { label: 'What comes first, what later or never?', placeholder: '...', rows: 4 }],
    checklist: ['I considered whether the Wallet, an email or a calendar entry would be enough'],
    model: `<p><b>Who:</b> six people per house, about once a week. The manager daily.</p>
<p><b>Device:</b> a reminder at 6 pm. Offline: nice, not necessary.</p>
<p><b>First time:</b> a link in the house group.</p>
<p><b>Decision:</b> website, installable. Nobody downloads an app for bins.</p>
<p><b>Before that:</b> a calendar subscription! "Whose turn is it" appears in everybody's own calendar, with the reminder they already know. Perhaps that's even all it takes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
