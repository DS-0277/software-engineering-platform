(function () {
  window.LESSONS.push({
    id: 'choosing-an-os',
    title: 'Living with Several Systems',
    summary: 'Working across Windows, macOS, Linux, Android and iOS: the same task on each system, the small differences that cause real bugs (paths, case, line endings, program formats), running one system inside another (dual boot, virtual machines, WSL, compatibility layers), cross-platform apps, and choosing the right system for a job.',
    sections: [
      {
        heading: 'The same task, five ways',
        html: `
          <p>Once you know the ideas, each system is mostly the same thing in a different place:</p>
          <table class="tbl">
            <tr><th>Task</th><th>Windows</th><th>macOS</th><th>Linux (GNOME)</th></tr>
            <tr><td>Find and open anything</td><td><kbd>Win</kbd>, then type</td><td><kbd>⌘</kbd> + <kbd>Space</kbd></td><td><kbd>Super</kbd>, then type</td></tr>
            <tr><td>See running processes</td><td>Task Manager</td><td>Activity Monitor</td><td>System Monitor, <code>top</code></td></tr>
            <tr><td>Install an app</td><td>Store, winget, installer</td><td>App Store, .dmg, Homebrew</td><td>Software centre, apt / dnf, Flatpak</td></tr>
            <tr><td>Built-in backup</td><td>File History, OneDrive</td><td>Time Machine, iCloud</td><td>Déjà Dup, Timeshift</td></tr>
            <tr><td>Disk encryption</td><td>BitLocker</td><td>FileVault</td><td>LUKS (chosen at install)</td></tr>
            <tr><td>Shell</td><td>PowerShell</td><td>zsh</td><td>bash (usually)</td></tr>
          </table>
          <p>On phones, Android and iOS share the same ideas too: Settings → Apps (or each app\'s page) for permissions, Settings → Battery to see what drains it, and Settings → System / General for updates.</p>`
      },
      {
        heading: 'Small differences, real bugs',
        html: `
          <p>Files and programs that move between systems hit the same handful of differences again and again:</p>
          <table class="tbl">
            <tr><th></th><th>Windows</th><th>macOS</th><th>Linux</th></tr>
            <tr><td>Path separator</td><td><code>\\</code> (and <code>/</code> usually works)</td><td><code>/</code></td><td><code>/</code></td></tr>
            <tr><td>Root</td><td>a drive letter, <code>C:\\</code></td><td><code>/</code></td><td><code>/</code></td></tr>
            <tr><td>Case-sensitive names</td><td>No</td><td>No (by default)</td><td>Yes</td></tr>
            <tr><td>Line ending</td><td>CR LF (<code>\\r\\n</code>)</td><td>LF (<code>\\n</code>)</td><td>LF (<code>\\n</code>)</td></tr>
            <tr><td>Programs</td><td><code>.exe</code> (PE format)</td><td><code>.app</code> bundle (Mach-O)</td><td>no extension, needs the x bit (ELF)</td></tr>
            <tr><td>Forbidden in names</td><td><code>\\ / : * ? " &lt; &gt; |</code></td><td><code>:</code> (and <code>/</code>)</td><td>only <code>/</code></td></tr>
          </table>
          <p>Classic bugs: a website works on a developer\'s Mac but breaks on the Linux server because the code says <code>Logo.png</code> and the file is <code>logo.png</code>; a shell script written on Windows fails on Linux with "bad interpreter" because of hidden <code>\\r</code> characters; a file called <code>notes: draft.txt</code> made on Linux cannot be copied to Windows.</p>`
      },
      {
        heading: 'Running one system inside another',
        html: `
          <ul>
            <li><b>Dual boot</b>: two systems on one computer, choosing at start-up. Each gets the full hardware, but only one runs at a time.</li>
            <li><b>Virtual machines</b> (Chapter 13): run a whole second OS in a window (VirtualBox, VMware, Parallels on Macs, Hyper-V). Easy and safe, a little slower.</li>
            <li><b>WSL</b>: a real Linux inside Windows (lesson 2).</li>
            <li><b>Compatibility layers</b>: translate one system\'s calls into another\'s without running the other OS. <b>Wine</b> runs many Windows programs on Linux and macOS; <b>Proton</b> (built on Wine) runs Windows games on the Steam Deck.</li>
            <li><b>Emulators and translators</b>: <b>Rosetta 2</b> translated Intel Mac apps for Apple silicon; Windows on ARM laptops translate x86 programs too.</li>
          </ul>`
      },
      {
        heading: 'Apps that run everywhere',
        html: `
          <p>Writing a separate app for five systems is expensive, so many apps are <b>cross-platform</b>:</p>
          <ul>
            <li><b>Web apps</b> run in any modern browser (Chapter 14). Nothing to install, but limited access to the device.</li>
            <li><b>Electron</b> apps (VS Code, Slack, Discord) package a web app with its own copy of Chromium for desktops. Easy to build; they use more memory.</li>
            <li><b>Flutter</b> and <b>React Native</b> build phone (and desktop) apps for Android and iOS from one codebase.</li>
            <li><b>Languages with runtimes</b>, such as Java or Python, run the same code wherever their runtime is installed (Chapter 12).</li>
          </ul>
          <p>Native apps, built with each system\'s own tools, still feel the smoothest and get new features first.</p>`
      },
      {
        heading: 'Choosing a system',
        html: `
          <p>There is no best operating system, only the best one for a job:</p>
          <ul>
            <li><b>Windows</b>: the widest choice of hardware, games and business software.</li>
            <li><b>macOS</b>: polished, works smoothly with iPhones, popular for creative work and software development, but only on Apple hardware.</li>
            <li><b>Linux</b>: free, private, runs well on old hardware, the native home of servers and developer tools; some commercial apps and games are missing.</li>
            <li><b>ChromeOS</b>: simple, cheap and hard to break; mostly browser-based.</li>
            <li><b>Android</b>: huge choice of phones at every price, more freedom to customise. <b>iOS</b>: long support, tight privacy controls, works smoothly with Macs.</li>
          </ul>
          <p>Ask: which apps must I run? What hardware do I have or can afford? What do the people I work with use? How long will I get updates? The rest is preference.</p>`
      }
    ],
    mistakes: [
      'Hard-coding Windows backslash paths into code that will run on Linux.',
      'Testing only on a case-insensitive Mac or Windows before deploying to a case-sensitive Linux server.',
      'Copying a script with Windows line endings to Linux and wondering why it fails.',
      'Choosing an OS by reputation instead of by the apps and hardware you actually need.',
      'Expecting a compatibility layer such as Wine to run every program perfectly.'
    ],
    recap: [
      'Every system has the same pieces in different places: search, process viewer, store, backup, encryption, shell.',
      'Watch for separators, drive letters, case sensitivity, line endings, program formats and forbidden characters.',
      'Dual boot, VMs, WSL, Wine/Proton and translators like Rosetta let one machine run another system\'s software.',
      'Web, Electron, Flutter and React Native apps run on many systems from one codebase.',
      'Choose by apps, hardware, people and update support.'
    ],
    exercises: [
      {
        id: 'pick-est',
        kind: 'estimate',
        title: 'The cost of CR LF',
        instructions: '<p>A text file has 50,000 lines and is 1,500,000 bytes with Linux (LF) line endings. How many bytes is it after converting to Windows (CR LF) line endings?</p>',
        answer: 1550000,
        range: [1549000, 1551000],
        unit: 'bytes',
        steps: 'Each line ending gains one extra byte (the CR). 50,000 lines × 1 byte = 50,000 bytes more: 1,500,000 + 50,000 = <b>1,550,000 bytes</b>, about 3% larger.',
        hint: 'How many extra characters does each line get?'
      },
      {
        id: 'pick-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Works on my machine',
        instructions: '<p>A website shows its logo perfectly on the developer\'s Mac, but on the Linux server the logo is missing. The HTML says <code>&lt;img src="images/Logo.png"&gt;</code>. What is the most likely cause?</p>',
        options: [
          { text: 'The file is really called logo.png: macOS ignored the case, Linux does not', why: 'The classic case-sensitivity bug.' },
          { text: 'Linux cannot show PNG images', why: 'It can.' },
          { text: 'The server has no graphics card', why: 'The browser shows the image, not the server.' },
          { text: 'Line endings in the PNG', why: 'Images do not have line endings.' }
        ],
        answer: 0,
        hint: 'Which systems are case-sensitive?'
      },
      {
        id: 'pick-code',
        title: 'Portable file names and line endings',
        instructions: `<p>Write <code>lineEnding(text)</code> returning <code>'CRLF'</code>, <code>'LF'</code>, <code>'mixed'</code> or <code>'none'</code>. Write <code>toLF(text)</code> converting every CR LF to LF. And write <code>portableName(name)</code> returning true only when a file name is safe on Windows, macOS and Linux: not empty, none of the characters <code>\\ / : * ? " &lt; &gt; |</code>, and not ending in a space or a dot.</p>`,
        starter: `function lineEnding(text) {
}

function toLF(text) {
}

function portableName(name) {
}

console.log(lineEnding('a\\r\\nb\\r\\n'), toLF('a\\r\\nb'), portableName('notes: draft.txt'));`,
        solution: `function lineEnding(text) {
  const crlf = (text.match(/\\r\\n/g) || []).length;
  const lf = (text.match(/\\n/g) || []).length - crlf;
  if (crlf && lf) return 'mixed';
  if (crlf) return 'CRLF';
  if (lf) return 'LF';
  return 'none';
}

function toLF(text) {
  return text.replace(/\\r\\n/g, '\\n');
}

function portableName(name) {
  if (!name) return false;
  if (/[\\\\/:*?"<>|]/.test(name)) return false;
  return !/[ .]$/.test(name);
}

console.log(lineEnding('a\\r\\nb\\r\\n'), toLF('a\\r\\nb'), portableName('notes: draft.txt'));`,
        tests: `
          test('CRLF', () => assertEqual(lineEnding('a\\r\\nb\\r\\n'), 'CRLF'));
          test('LF', () => assertEqual(lineEnding('a\\nb\\n'), 'LF'));
          test('mixed', () => assertEqual(lineEnding('a\\r\\nb\\n'), 'mixed'));
          test('none', () => assertEqual(lineEnding('one line'), 'none'));
          test('convert', () => assertEqual(toLF('a\\r\\nb\\r\\n'), 'a\\nb\\n'));
          test('colon not portable', () => assertEqual(portableName('notes: draft.txt'), false));
          test('normal name', () => assertEqual(portableName('notes-draft.txt'), true));
          test('trailing dot', () => assertEqual(portableName('report.'), false));
          test('empty', () => assertEqual(portableName(''), false));
        `,
        hint: 'Count CR LF pairs first, then subtract them from the count of all LFs to get lone LFs.'
      }
    ],
    quiz: [
      { q: 'Which system treats Notes.txt and notes.txt as different files by default?', options: ['Windows', 'macOS', 'Linux', 'All of them'], answer: 2, explain: 'Windows and macOS (by default) do not.' },
      { q: 'Windows text files traditionally end lines with…', options: ['LF', 'CR LF', 'A semicolon', 'Nothing'], answer: 1, explain: 'macOS and Linux use LF only.' },
      { q: 'What does Proton on the Steam Deck do?', options: ['Charges the battery', 'Translates Windows game calls so they run on Linux', 'Runs Android apps', 'Overclocks the CPU'], answer: 1, explain: 'It is built on Wine.' },
      { q: 'An Electron app such as VS Code is…', options: ['Only for Windows', 'A web app packaged with its own browser engine, running on all desktops', 'A kernel module', 'A virtual machine'], answer: 1, explain: 'Easy to build, uses more memory.' },
      { q: 'Dual booting means…', options: ['Two systems on one computer, choosing one at start-up', 'Running two computers', 'Booting twice as fast', 'Using two monitors'], answer: 0, explain: 'Only one runs at a time.' },
      { q: 'Which question matters most when choosing an operating system?', options: ['Which has the nicest wallpaper', 'Which apps and hardware you need, and how long it gets updates', 'Which is newest', 'Which uses the most RAM'], answer: 1, explain: 'There is no single best OS.' }
    ],
    project: {
      id: 'pick-project',
      kind: 'decision',
      title: 'The right system for each person',
      instructions: `<p>Recommend an operating system (and device type) for each person, with one reason and one trade-off: (a) a video editor whose studio uses Final Cut Pro and iPhones; (b) a school with a small budget that needs 200 easy-to-manage laptops for browser-based work; (c) a gamer who plays new Windows games; (d) a web developer whose code runs on Linux servers; (e) a grandparent who wants a simple phone with many years of updates.</p>`,
      prompts: [
        { label: 'Recommendations for (a) to (c)', rows: 4 },
        { label: 'Recommendations for (d) and (e)', rows: 3 },
        { label: 'Which one could reasonably go either way, and why?', rows: 2 }
      ],
      checklist: [
        '(a) macOS: Final Cut is Mac-only, works with iPhones; trade-off: cost and Apple hardware only',
        '(b) ChromeOS (Chromebooks): cheap, simple, centrally managed; trade-off: needs the web, few desktop apps',
        '(c) Windows: widest game support and anti-cheat; trade-off: more setup and updates to manage',
        '(d) Linux, macOS, or Windows with WSL: same tools as the servers',
        '(e) An iPhone or a phone with a long update promise, with simple settings turned on'
      ],
      model: `<p><b>(a)</b> macOS on a Mac: Final Cut Pro only runs there and AirDrop with the iPhones is easy. Trade-off: expensive hardware, and only from Apple.</p>
        <p><b>(b)</b> ChromeOS on Chromebooks: cheap, start in seconds, hard to break, updated automatically and managed from one admin console. Trade-off: they depend on web apps and the internet.</p>
        <p><b>(c)</b> Windows on a gaming PC: almost every new game and its anti-cheat system supports Windows first. Trade-off: more maintenance (drivers, updates, security). A Steam Deck with Proton is an alternative for many, but not all, games.</p>
        <p><b>(d)</b> Linux, or macOS, or Windows with WSL: all give the same command-line tools as the Linux servers, which avoids "works on my machine" bugs. Many developers choose macOS for its polish plus Unix underneath.</p>
        <p><b>(e)</b> An iPhone, or an Android phone with a long update promise (such as a Pixel), with large text, Find My and automatic updates on. Trade-off: cost versus cheaper phones with short support.</p>
        <p><b>Either way</b>: (d) depends mostly on preference; (e) depends on what the rest of the family uses, because they will be the ones helping.</p>`,
      hint: 'Start from the apps each person must run.'
    }
  });
})();
