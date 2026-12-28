window.LESSONS.push({
  id: 'desktop-releases',
  title: 'Releasing desktop apps',
  summary: 'Installers, signatures, warnings, and updates that come by themselves.',
  sections: [
    {
      heading: 'Three benches, three rules',
      html: `
<p>The program for Paul's front desk runs on Windows. Rosa would like to have it on her Mac as well. Every system has its own idea of a parcel:</p>
<div class="tbl"><table><tr><th>Windows</th><th>macOS</th><th>Linux</th></tr></table></div>
<p>Parcel | MSIX or an installer (.msi, .exe) | .dmg or .pkg with an .app inside | .deb, .rpm, Flatpak, AppImage Signature | Certificate for signing code | "Developer ID" from Apple, then <b>notarisation</b> | Usually through the package source Without it | A blue window warns: "unknown publisher" | It won't open just like that | Depends on the system Store | Microsoft Store | Mac App Store | Flathub, Snap Store</p>
<p><b>Notarisation</b> means: you send the finished program to Apple, a machine checks it for malware, and you get a seal. It usually takes minutes. It isn't a review like in the App Store.</p>
`
    },
    {
      heading: 'What you should know about signing on Windows',
      html: `
<p>Checked in December 2026:</p>
<ul><li>In the <b>Microsoft Store</b>, MSIX packages are signed by Microsoft. No certificate, no warning.</li><li>Outside of it: a certificate, or <b>Azure Artifact Signing</b>, for about $10 a month, for organisations in the USA, Canada, the EU and the UK.</li><li>New programs still get a warning at the beginning. <b>Trust grows</b> with the number of downloads. Expensive "EV" certificates haven't helped you past it since 2024.</li><li>Certificates are valid for 460 days at most. Put it in the calendar, otherwise you can't publish on the day when you need to.</li></ul>
`
    },
    {
      heading: 'Updates',
      html: `
<p>Nobody looks for updates. So the program does it itself: when it starts, it asks "Is there anything new?", loads it in the background, checks the <b>signature</b>, and installs it the next time it's closed. Tauri and Electron bring this along.</p>
<ul><li><b>Never in the middle of work.</b> Not at 9:15 with Mrs. Yilmaz at the desk</li><li><b>Paul can say "tonight"</b></li><li><b>Some at a time:</b> first the desk on Mill Lane, then the others</li><li><b>The old version stays</b> for as long as it takes to be sure that the new one starts</li><li><b>The local database</b> has to survive the update. Try it: from the <i>oldest</i> version to the newest, not just from the last one</li></ul>
`,
      tip: 'Install your own program on a computer that isn\'t yours, once. An old one, without developer tools, with somebody else\'s account. You\'ll see three windows that you\'ve never seen before.'
    }
  ],
  exercises: [
    {
      id: 'desktop-releases-1',
      title: 'What will the customer notice?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A warning', 'Nothing', 'Doesn\'t open'],
      items: [
      { text: 'The installer has no signature', bucket: 'A warning', why: '"Unknown publisher"' },
      { text: 'The MSIX package comes from the Microsoft Store', bucket: 'Nothing', why: 'Signed by Microsoft' },
      { text: 'The program for the Mac was signed but not notarised, and downloaded from the web', bucket: 'Doesn\'t open', why: 'The seal is missing' },
      { text: 'Brand new program, correctly signed, 12 downloads', bucket: 'A warning', why: 'Trust still has to grow' },
      { text: 'The update runs at night, the signature fits', bucket: 'Nothing', why: 'That\'s how it should be' },
      { text: 'The update was loaded only halfway, and nobody checked the signature', bucket: 'Doesn\'t open', why: 'That\'s why you check first, then exchange' }
    ]
    },
    {
      id: 'desktop-releases-2',
      title: 'The certificate runs out on 2 May',
      instructions: `<p>Kofi notices it on 28 April. The first version comes out on 3 May.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Postpone the start', why: 'That isn\'t necessary yet.' },
      { text: 'It\'s fine, programs that have been signed carry on', why: 'They do, if there was a time stamp. But the <i>new</i> version can\'t be signed.' },
      { text: 'Order a new one today, sign this version with the old one before 2 May, and put a reminder in the calendar 60 days before the end', why: 'Checking who you are often takes several days.' },
      { text: 'Send it out without a signature, Paul will click it away', why: 'Then you\'ve taught Paul to click warnings away.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s notarisation on a Mac?', options: ['A lawyer signs the program', 'Apple\'s machine checks the finished program for malware and gives it a seal', 'The app is listed in the store'], answer: 1, explain: 'Needed for programs from outside the Mac App Store.' },
    { q: 'Your program is signed, and Windows still warns. Why?', options: ['It\'s new, trust grows with the downloads', 'The signature is always wrong', 'Windows doesn\'t like Rust'], answer: 0, explain: 'It gets less with time.' },
    { q: 'When should an update be installed?', options: ['Immediately, always', 'Never', 'When nobody\'s working with it, and the signature has been checked'], answer: 2, explain: 'And the old version stays until the new one runs.' }
  ],
  project:
  {
    id: 'desktop-releases-p',
    title: 'From your computer to theirs',
    instructions: `<p>Describe how a program gets onto somebody else's computer, and how it stays up to date.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which systems, which parcels?', placeholder: '...', rows: 4 }, { label: '2. Which signature, from whom, valid until when?', placeholder: '...', rows: 4 }, { label: '3. What does the person see when installing it for the first time?', placeholder: '...', rows: 4 }, { label: '4. How do updates arrive? When, and who can say "later"?', placeholder: '...', rows: 4 }, { label: '5. What happens to the data during an update?', placeholder: '...', rows: 4 }],
    checklist: ['Tried on a computer that isn\'t mine', 'The end of the certificate is in the calendar', 'An update from the oldest version was tried'],
    model: `<p><b>Systems:</b> one laptop with Linux. A folder on a stick.</p>
<p><b>Signature:</b> none. The stick comes from me, I bring it in person. For more than one library, I'd use a Flatpak.</p>
<p><b>First time:</b> an icon on the desktop.</p>
<p><b>Updates:</b> I come on Mondays. Ana can always say no.</p>
<p><b>Data:</b> in a different folder. Before each update, a copy with the date.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
