window.LESSONS.push({
  id: 'compatibility-testing',
  title: 'Compatibility testing',
  summary: 'Browsers, phones, desktops and system versions, real or simulated.',
  sections: [
    {
      heading: 'Two hundred combinations',
      html: `
<p>Android 11 to 17, iOS 18 to 27, four browsers, small and large phones, Windows with 4 GB, Macs. Nobody can test all of that. You <b>choose</b>, by three questions:</p>
<ol><li><b>What do our customers have?</b> Look at your own numbers, not at those of the whole world.</li><li><b>Where does something behave differently?</b> Safari has its own engine. All browsers on iPhones used to run on it, and outside the EU they mostly still do.</li><li><b>Where would it be bad?</b> Paul's computer is one device, but without it nothing works.</li></ol>
`
    },
    {
      heading: 'Real, simulated or rented',
      html: `
<div class="tbl"><table><tr><th></th><th>Good for</th><th>Not good for</th></tr><tr><td><b>Simulator, emulator</b></td><td>Quick, free, every size</td><td>Camera, battery, Bluetooth, real speed</td></tr><tr><td><b>Real devices of your own</b></td><td>How it really feels</td><td>You can't buy 30</td></tr><tr><td><b>Rented devices</b> (BrowserStack, Firebase Test Lab, AWS Device Farm)</td><td>Many real phones over the internet</td><td>Costs something, somewhat slow</td></tr></table></div>
<p>At Little Oak: automatic tests on simulators at every change. Four real devices in a drawer, among them <b>the oldest one that we promise to support</b>. Before each release, half an hour with those four.</p>
`
    },
    {
      heading: 'What do we promise?',
      html: `
<p>Write it down: "The two latest versions of Chrome, Safari, Firefox and Edge. Android 11 and later. iOS 18 and later. The front desk: Windows 10 and 11, 4 GB." Everything else may work, but nobody promises it. That sentence belongs in the contract (Lesson 7.5).</p>
`,
      tip: 'Ask Hana which phones people complain with. That\'s the cheapest device list in the world.'
    }
  ],
  exercises: [
    {
      id: 'compatibility-testing-1',
      title: 'Where do you test it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Real device', 'Simulator', 'Rented'],
      items: [
      { text: 'Take a photo in poor light', bucket: 'Real device', why: 'No simulator has a dirty lens.' },
      { text: 'Does the page look right on 12 sizes?', bucket: 'Simulator', why: 'Fast and free.' },
      { text: 'Does the label printer print?', bucket: 'Real device', why: 'There\'s only one of them.' },
      { text: 'Every change, automatically, at night too', bucket: 'Simulator', why: 'Has to be quick.' },
      { text: 'A complaint from somebody with a phone that nobody has', bucket: 'Rented', why: 'One hour is enough.' },
      { text: 'Is it fast enough on Mrs. Yilmaz\'s old phone?', bucket: 'Real device', why: 'Real speed.' }
    ]
    },
    {
      id: 'compatibility-testing-2',
      title: '0.8% with an old browser',
      instructions: `<p>0.8% of the visitors come with a browser from 2019. The page stays empty for them. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing', why: 'A white page without a word?' },
      { text: 'Look at who they are, show them a clear hint with our telephone number, and don\'t promise the browser', why: 'They can still get help, and the effort is small.' },
      { text: 'Tell them to buy a new phone', why: 'Mrs. Yilmaz would be hurt.' },
      { text: 'Rebuild everything so that it works there', why: 'Three weeks for 0.8%?' }
    ],
      answer: 1,
      explain: 'You needn\'t support everything. But you should never leave anybody in front of a white page.'
    }
  ],
  quiz: [
    { q: 'How do you choose the devices for testing?', options: ['The newest ones', 'By what your customers have, where something behaves differently, and where it would be bad', 'All of them'], answer: 1, explain: 'Your own numbers count.' },
    { q: 'What can\'t a simulator show?', options: ['Camera, battery and real speed', 'The size of the page', 'Texts'], answer: 0, explain: 'For that, you need real devices.' },
    { q: 'What do people see whose browser you don\'t support?', options: ['A white page', 'An error in English', 'A clear hint and another way to get help'], answer: 2, explain: 'Not supporting something doesn\'t mean leaving people alone.' }
  ],
  project:
  {
    id: 'compatibility-testing-p',
    title: 'Your list of devices',
    instructions: `<p>Decide what your product is tested on.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do your users have? Where do the numbers come from?', placeholder: '...', rows: 4 }, { label: '2. The list of devices, eight at most', placeholder: '...', rows: 4 }, { label: '3. Which one is the oldest that you promise?', placeholder: '...', rows: 4 }, { label: '4. Real, simulated, rented?', placeholder: '...', rows: 4 }, { label: '5. What do the others see?', placeholder: '...', rows: 4 }],
    checklist: ['The numbers are your own', 'One device that few have, but that\'s important, is in there', 'The promise is one sentence'],
    model: `<p><b>Have:</b> asked at the meeting: 70% Android, 25% iPhone, three people with a computer only.</p>
<p><b>List:</b> Ana's Android phone (cheap, 2021), iPhone, Firefox on Windows, the club's tablet.</p>
<p><b>Oldest:</b> Android 11.</p>
<p><b>Real:</b> all four, they belong to us. <b>Simulated:</b> Safari.</p>
<p><b>Others:</b> "This browser is too old. Call Ana: ..."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
