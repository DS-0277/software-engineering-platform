window.LESSONS.push({
  id: 'web-phone-desktop',
  title: 'Web, phone, desktop or several',
  summary: 'Reach, device features and cost.',
  sections: [
    {
      heading: 'Not "what\'s modern?" but "where are they?"',
      html: `
<p>Every surface costs money twice: when it's built, and every month after that. So the first question isn't which framework, but <b>where people are when they need it</b>.</p>
<ul><li>Mrs. Yilmaz is in the kitchen, her fern in front of her, the <b>phone</b> in her hand. She'll use it once, perhaps twice a year. Would she install an app for that?</li><li>Karim has 40 plants and writes every week. For him, an <b>app</b> with notifications is worth it.</li><li>Paul sits at a <b>computer</b> for eight hours, prints labels and talks on the phone at the same time.</li></ul>
<p>Three people, three answers.</p>
`
    },
    {
      heading: 'What each surface can do',
      html: `
<div class="tbl"><table><tr><th></th><th>Web page</th><th>Phone app</th><th>Desktop program</th></tr><tr><td>Begin to use it</td><td>Click on a link</td><td>Find it, install it, sign in</td><td>Install it, often with rights from IT</td></tr><tr><td>Can be found by searching</td><td>Yes</td><td>Hardly</td><td>No</td></tr><tr><td>Camera, notifications</td><td>Partly</td><td>Very well</td><td>Rarely needed</td></tr><tr><td>Printers, files, special devices</td><td>Hardly</td><td>Hardly</td><td>Very well</td></tr><tr><td>Without internet</td><td>Partly</td><td>Yes</td><td>Yes</td></tr><tr><td>Bring out a fix</td><td>In minutes</td><td>Through the store, often within a day or two</td><td>Update program, needs days until all have it</td></tr><tr><td>Who else has a say?</td><td>Nobody</td><td>The app stores, with rules and fees</td><td>Partly the makers of the system</td></tr></table></div>
<p>Between them there's the <b>web app that can be installed</b> (PWA): a web page with an icon on the home screen, which also works for a while without internet. Good for many cases. On the iPhone it can do less than on Android.</p>
`
    },
    {
      heading: 'The order counts',
      html: `
<p>If you need several, don't build them at the same time. Begin with the one that <b>reaches the most people for the least money</b>, and learn from it. That's nearly always the web page. Plant Clinic does it like this: web page and front desk first, then the phone app. In the app there will be only what the web page can't do as well.</p>
`,
      tip: 'Ask: "What would people do if we had only a web page?" If the answer is "the same, only a little less comfortable", you\'ve found your first version.'
    }
  ],
  exercises: [
    {
      id: 'web-phone-desktop-1',
      title: 'Which surface first?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Web page', 'Phone app', 'Desktop program'],
      items: [
      { text: 'People look for "fern brown tips" and have never heard of you', bucket: 'Web page', why: 'They come from a search engine.' },
      { text: 'Runners record their route every morning, with the phone in their pocket', bucket: 'Phone app', why: 'Needs position data in the background.' },
      { text: 'A pharmacy with a till, a label printer and bad internet', bucket: 'Desktop program', why: 'Devices and work without a network.' },
      { text: 'Once a year, parents register their children for the summer camp', bucket: 'Web page', why: 'Nobody installs anything for that.' },
      { text: 'People edit films of 80 GB', bucket: 'Desktop program', why: 'Large files and all the power of the computer.' },
      { text: 'Delivery drivers scan parcels and get their next address', bucket: 'Phone app', why: 'Camera, position, notifications.' }
    ]
    },
    {
      id: 'web-phone-desktop-2',
      title: '"We need an app"',
      instructions: `<p>A museum wants an app. Visitors should be able to hear something about the pictures. What do you ask first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"How many people would install something for a visit of two hours? What about a code beside each picture that opens a web page?"', why: 'No installation, works at once, half the price.' },
      { text: '"What colour should the icon be?"', why: 'At the very end.' },
      { text: '"Do you have $80,000?"', why: 'Perhaps they only need $15,000.' },
      { text: '"iOS or Android?"', why: 'Two questions too early.' }
    ],
      answer: 0,
      explain: '"App" often only means: "on the phone". A web page is on the phone too.'
    }
  ],
  quiz: [
    { q: 'What\'s the first question when choosing a surface?', options: ['Which framework is modern?', 'Where are people, and what are they doing when they need it?', 'What do the others have?'], answer: 1, explain: 'From that follow the devices, and only then the tools.' },
    { q: 'When is a phone app worth it?', options: ['Always', 'When people use it often, or it needs the device: camera, notifications, position', 'When there\'s money left'], answer: 1, explain: 'For two visits a year, hardly anybody installs anything.' },
    { q: 'Which surface brings out a fix the fastest?', options: ['The web page', 'The phone app', 'The desktop program'], answer: 0, explain: 'At the next click everybody has the new version.' }
  ],
  project:
  {
    id: 'web-phone-desktop-p',
    title: 'Your surfaces',
    instructions: `<p>For a product of your choice: where are the people, and what do you build first?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three kinds of users: where are they, what\'s in their hands, how often do they come?', placeholder: '...', rows: 4 }, { label: '2. Which surface for whom?', placeholder: '...', rows: 4 }, { label: '3. What do you build first, and why?', placeholder: '...', rows: 4 }, { label: '4. Which one do you leave out, and what\'s lost by that?', placeholder: '...', rows: 4 }],
    checklist: ['Each surface has people who need it', 'There\'s an order', 'I\'ve thought about what happens every month'],
    model: `<p><b>Tool library in the town.</b> Members borrow a drill for a weekend.</p>
<p><b>Members:</b> at home, phone or laptop, four times a year. <b>Volunteers:</b> at the counter, tablet, hands dirty. <b>Board:</b> once a month, a list.</p>
<p><b>Web page</b> for everybody. At the counter the same page on a tablet, with large buttons.</p>
<p><b>First:</b> search and reserve. <b>Left out:</b> an app. What's lost: a notification "Bring back the drill". An email will do.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
