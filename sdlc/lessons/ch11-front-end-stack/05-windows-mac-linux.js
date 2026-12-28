window.LESSONS.push({
  id: 'windows-mac-linux',
  title: 'Windows, macOS and Linux',
  summary: 'WinUI, WPF, SwiftUI, Qt, Electron, Tauri, Flutter and Compose, by size, speed and system access.',
  sections: [
    {
      heading: 'The forgotten third',
      html: `
<p>Everybody talks about web and phones. But the work in shops, workshops, laboratories, studios and hospitals takes place at <b>computers</b>. There, other things count: printers, scales, large files, two screens, keys, and a computer that nobody has touched for eight years.</p>
<p>Two families:</p>
<p><b>Native</b></p>
<ul><li><b>WinUI 3 and WPF</b> (C#): for Windows. WPF is old, proven and still in very many companies.</li><li><b>SwiftUI</b> (and AppKit): for the Mac.</li><li><b>Qt</b> (C++, or Python with PySide): for everything, also for machines and cars. Look at the licence.</li></ul>
<p><b>Shared</b></p>
<ul><li><b>Electron:</b> a web page with its own browser inside. Large and hungry, but it's the same everywhere. VS Code, Slack and Discord are built with it.</li><li><b>Tauri:</b> a web page in the system's own web view, with a small core in Rust. The program is often under 10 MB, compared with about 100 MB and more.</li><li><b>Flutter</b> and <b>Compose Multiplatform:</b> also run on the desktop, if you already use them for the phone.</li></ul>
`
    },
    {
      heading: 'What the desktop also demands',
      html: `
<ul><li><b>Signing:</b> without a signature, Windows and macOS warn people away: "unknown developer". You need a certificate or an account for that, and it costs money every year (Lesson 23.6).</li><li><b>Updates:</b> nobody downloads a new version by themselves. So a way to update belongs in the first version.</li><li><b>Two worlds of data:</b> what's on the computer when the internet is gone, and how does it come together again?</li><li><b>Old systems:</b> which version of Windows is still there? Ask before you begin.</li></ul>
`,
      tip: 'Ask to see the real computer, and sit down at it for an hour. You\'ll learn more there than from any table: the mouse sticks, the screen is small, and there\'s a cat on the keyboard.'
    }
  ],
  exercises: [
    {
      id: 'windows-mac-linux-1',
      title: 'Which one fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Electron', 'WPF or WinUI', 'SwiftUI', 'Qt'],
      items: [
      { text: 'A chat program that should be exactly the same on three systems, by a web team', bucket: 'Electron', why: 'Size matters less than being the same.' },
      { text: 'A program for a company with 4,000 Windows computers and C# developers', bucket: 'WPF or WinUI', why: 'One system, at home there.' },
      { text: 'A small, fine writing program only for the Mac', bucket: 'SwiftUI', why: 'Feels like the Mac.' },
      { text: 'The display of a coffee machine and the program for the workshop', bucket: 'Qt', why: 'Machines are Qt\'s home.' },
      { text: 'Reading a scale and a scanner at a till with Windows', bucket: 'WPF or WinUI', why: 'Close to the devices.' },
      { text: 'An editor with hundreds of extensions written in JavaScript', bucket: 'Electron', why: 'That\'s how VS Code came about.' }
    ]
    },
    {
      id: 'windows-mac-linux-2',
      title: '"Can\'t it simply be a web page?"',
      instructions: `<p>Rosa asks why Paul needs a program at all. "He has a browser." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"For almost everything it could. Two things speak against it: printing at one click, and working when the internet is gone. If you got a second internet connection and a different printer, I\'d recommend the web page."', why: 'Names the needs, and shows when the other answer would be right.' },
      { text: '"Good, then only a web page."', why: 'And on Saturday at 10 the internet is gone.' },
      { text: '"That\'s already decided."', why: 'Decisions have reasons. Say them.' },
      { text: '"Programs are better."', why: 'Than what, and for whom?' }
    ],
      answer: 0,
      explain: 'The program is only right as long as these two needs exist. Write that down too.'
    }
  ],
  quiz: [
    { q: 'Why is Tauri so much smaller than Electron?', options: ['It can do less', 'It uses the web view that the system already has, instead of bringing its own browser along', 'It\'s compressed'], answer: 1, explain: 'The price: the page can look a little different on each system.' },
    { q: 'What happens without a signature?', options: ['Windows and macOS warn people about your program', 'Nothing', 'It runs more slowly'], answer: 0, explain: 'Plan the certificate and its costs from the start.' },
    { q: 'When is a web page better than a desktop program?', options: ['Never', 'Always', 'When nobody needs devices, large files or work without internet'], answer: 2, explain: 'Then you save the installing and the updating.' }
  ],
  project:
  {
    id: 'windows-mac-linux-p',
    title: 'At the counter',
    instructions: `<p>Find a place where people work with a desktop program: a doctor's, a workshop, a library.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s connected to it? (printer, scanner, till ...)', placeholder: '...', rows: 4 }, { label: '2. What happens when the internet is gone?', placeholder: '...', rows: 4 }, { label: '3. How old does the computer look?', placeholder: '...', rows: 4 }, { label: '4. What would you build it with today, and why?', placeholder: '...', rows: 4 }, { label: '5. How would updates get onto it?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve seen the place or asked somebody', 'A device decides something in it', 'Updates are planned'],
    model: `<p><b>Place:</b> the bicycle workshop next door.</p>
<p><b>Connected:</b> receipt printer, scanner for spare parts, card machine.</p>
<p><b>Internet gone:</b> they write on paper and type it in later. Twice a month.</p>
<p><b>Computer:</b> Windows, about seven years old, 8 GB.</p>
<p><b>Built with:</b> Tauri, if there's a web version too. If only this computer exists: C# with WPF, because the scanner comes with a finished library.</p>
<p><b>Updates:</b> the program asks when it starts, and installs in the evening.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
