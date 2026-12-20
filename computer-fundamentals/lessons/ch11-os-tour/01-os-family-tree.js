(function () {
  window.LESSONS.push({
    id: 'os-family-tree',
    title: 'The Operating System Family Tree',
    summary: 'Where today\'s operating systems come from: the Unix family (BSD, macOS, iOS, Linux, Android) and the Windows NT family, what a kernel family means, open source versus closed source, which systems run on which devices, and what they all share.',
    sections: [
      {
        heading: 'Five systems, two big families',
        html: `
          <p>Almost every computer and phone you will meet runs one of five operating systems: <b>Windows</b>, <b>macOS</b>, <b>Linux</b>, <b>Android</b> or <b>iOS</b> (with iPadOS, watchOS and others as close relatives). They look very different, but underneath they come from just two big families:</p>
          <ul>
            <li>The <b>Unix family</b>. Unix was written at Bell Labs around 1970. Its ideas (a file tree starting at <code>/</code>, users and permissions, processes, pipes, a shell) were copied and rewritten many times. macOS, iOS, Linux and Android all belong here.</li>
            <li>The <b>Windows NT family</b>. Microsoft built the NT kernel in the early 1990s. Every modern Windows (10, 11, Windows Server, Xbox) runs on it. The older MS-DOS and Windows 95/98 line died out around 2001.</li>
          </ul>`
      },
      {
        heading: 'The Unix branch',
        html: `
          <ul>
            <li><b>BSD</b>: a version of Unix from the University of California, Berkeley. Its descendants (FreeBSD, OpenBSD) still run servers, routers and game consoles.</li>
            <li><b>macOS and iOS</b>: Apple\'s systems are built on <b>Darwin</b>, which uses the <b>XNU</b> kernel (a mix of the Mach kernel and BSD code). That is why the macOS Terminal feels just like Linux. iPadOS, watchOS, tvOS and visionOS are all Darwin too.</li>
            <li><b>Linux</b>: a kernel written from scratch by Linus Torvalds in 1991, inspired by Unix but sharing no Unix code. Combined with free tools from the GNU project, it became a complete system. It runs most web servers, almost all supercomputers, and countless routers, TVs and cars.</li>
            <li><b>Android</b>: Google\'s phone system uses the <b>Linux kernel</b>, with its own very different layer of libraries and apps on top. So most of the world\'s phones are Linux machines.</li>
          </ul>
          <p>"Unix-like" means a system that behaves like Unix (the same commands, paths and permissions) even if it shares no original code. Linux is Unix-like; macOS is officially certified as Unix.</p>`
      },
      {
        heading: 'Kernel versus the rest',
        html: `
          <p>An operating system is a <b>kernel</b> plus everything around it: drivers, libraries, a desktop or home screen, settings and built-in apps (lesson 10.1). Two systems can share a kernel and still feel nothing alike:</p>
          <table class="tbl">
            <tr><th>System</th><th>Kernel</th><th>What you see</th></tr>
            <tr><td>Windows</td><td>NT</td><td>Start menu, taskbar, File Explorer</td></tr>
            <tr><td>macOS</td><td>XNU (Darwin)</td><td>Dock, menu bar, Finder</td></tr>
            <tr><td>iOS / iPadOS</td><td>XNU (Darwin)</td><td>Home screen of app icons</td></tr>
            <tr><td>Linux desktop</td><td>Linux</td><td>GNOME, KDE Plasma or another desktop you choose</td></tr>
            <tr><td>Android</td><td>Linux</td><td>Home screen, Google Play, Android apps</td></tr>
            <tr><td>ChromeOS</td><td>Linux</td><td>A browser-centred desktop</td></tr>
          </table>
          <p>An app built for one system usually will not run on another, even with the same kernel: Android apps need Android\'s libraries, not just Linux. Apps talk to the libraries and system calls, and those differ.</p>`
      },
      {
        heading: 'Open source and closed source',
        html: `
          <p><b>Open source</b> means anyone can read, change and share the source code, under a licence. <b>Closed source</b> (proprietary) means only the company can.</p>
          <ul>
            <li><b>Linux</b> is open source (GPL licence). Anyone can build their own version, which is why there are hundreds of <b>distributions</b> (lesson 4).</li>
            <li><b>Android</b>: the core (AOSP) is open source, but most phones also ship Google\'s closed apps and services.</li>
            <li><b>Darwin</b> (the base of macOS) is partly open source, but the desktop, apps and iOS are closed.</li>
            <li><b>Windows</b> is closed source.</li>
          </ul>
          <p>Open source does not automatically mean free of cost or more secure, but it does mean anyone can check the code, fix bugs and keep old hardware alive after the original company stops caring.</p>`
      },
      {
        heading: 'Which system runs where',
        html: `
          <ul>
            <li><b>Desktops and laptops</b>: Windows is the most common by far, then macOS, with Linux and ChromeOS a small but real share.</li>
            <li><b>Phones</b>: Android runs most phones worldwide (about seven in ten); iOS runs the rest, with a larger share in some countries such as the US and Japan.</li>
            <li><b>Servers and the cloud</b>: overwhelmingly Linux, with Windows Server for some company systems.</li>
            <li><b>Embedded devices</b>: Linux, small real-time systems (RTOS) or no OS at all.</li>
          </ul>
          <p>Market shares change every year, so treat any exact number as a snapshot. The shape is stable: Windows on desks, Android in pockets, Linux in data centres, Apple strong in its own devices.</p>`
      }
    ],
    mistakes: [
      'Thinking macOS is based on Linux: it is based on Darwin and BSD, a different Unix branch.',
      'Thinking Android apps run on any Linux, or Linux apps on Android: same kernel, different everything else.',
      'Equating open source with "free of cost" or "automatically secure".',
      'Quoting market shares as permanent facts.'
    ],
    recap: [
      'Two families: Unix (BSD, macOS, iOS, Linux, Android) and Windows NT.',
      'macOS and iOS run on Darwin with the XNU kernel; Android and ChromeOS run on the Linux kernel.',
      'An OS is a kernel plus libraries, desktop and apps; sharing a kernel does not make apps compatible.',
      'Linux is open source; Android is partly open; Windows, macOS and iOS are mostly closed.',
      'Windows leads desktops, Android leads phones, Linux leads servers.'
    ],
    exercises: [
      {
        id: 'fam-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which kernel?',
        instructions: '<p>Sort each system by the kernel it runs on.</p>',
        buckets: ['Linux', 'XNU (Darwin)', 'Windows NT'],
        items: [
          { text: 'Android', bucket: 'Linux', why: 'Android uses the Linux kernel with its own libraries on top.' },
          { text: 'iPadOS', bucket: 'XNU (Darwin)', why: 'All of Apple\'s systems share Darwin.' },
          { text: 'Windows 11', bucket: 'Windows NT', why: 'Every modern Windows runs on NT.' },
          { text: 'Ubuntu', bucket: 'Linux', why: 'A Linux distribution.' },
          { text: 'macOS', bucket: 'XNU (Darwin)', why: 'Darwin, with BSD parts.' },
          { text: 'ChromeOS', bucket: 'Linux', why: 'Google builds it on the Linux kernel.' },
          { text: 'Xbox system software', bucket: 'Windows NT', why: 'It is a Windows NT relative.' }
        ],
        hint: 'Apple uses its own kernel; Google uses Linux for both of its systems.'
      },
      {
        id: 'fam-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Same kernel, different apps',
        instructions: '<p>A friend says: "Android runs Linux, so I can install my Android app straight onto my Ubuntu laptop." What is the best reply?</p>',
        options: [
          { text: 'Yes, any Linux runs Android apps', why: 'The kernel is shared, but the apps need Android\'s libraries and runtime.' },
          { text: 'No: the kernel is shared, but Android apps need Android\'s own libraries and app runtime, which Ubuntu does not have', why: 'Correct. Apps talk to libraries and frameworks, not just to the kernel.' },
          { text: 'No, because Android is closed source', why: 'Android\'s core is open source; that is not the reason.' },
          { text: 'Yes, if the laptop has a touch screen', why: 'The screen is not the problem.' }
        ],
        answer: 1,
        hint: 'What else does an app need besides a kernel?'
      },
      {
        id: 'fam-code',
        title: 'Walk the family tree',
        instructions: `<p>The family tree is given as an object mapping each system to its parent (<code>null</code> for a root). Write <code>lineage(tree, name)</code> returning the list from the system up to its root, and <code>related(tree, a, b)</code> returning the nearest shared ancestor (the tree follows ideas, not only code: Linux is listed under Unix because it copies its design) of two systems, or <code>null</code> if they are in different families.</p>`,
        starter: `function lineage(tree, name) {
}

function related(tree, a, b) {
}

const tree = { Unix: null, BSD: 'Unix', Darwin: 'BSD', macOS: 'Darwin', iOS: 'Darwin', Linux: 'Unix', Android: 'Linux', NT: null, Windows11: 'NT' };
console.log(lineage(tree, 'iOS'), related(tree, 'macOS', 'Android'), related(tree, 'iOS', 'Windows11'));`,
        solution: `function lineage(tree, name) {
  const out = [];
  let cur = name;
  while (cur !== null && cur !== undefined) {
    out.push(cur);
    cur = tree[cur];
  }
  return out;
}

function related(tree, a, b) {
  const up = lineage(tree, a);
  for (const x of lineage(tree, b)) if (up.includes(x)) return x;
  return null;
}

const tree = { Unix: null, BSD: 'Unix', Darwin: 'BSD', macOS: 'Darwin', iOS: 'Darwin', Linux: 'Unix', Android: 'Linux', NT: null, Windows11: 'NT' };
console.log(lineage(tree, 'iOS'), related(tree, 'macOS', 'Android'), related(tree, 'iOS', 'Windows11'));`,
        tests: `
          const tree = { Unix: null, BSD: 'Unix', Darwin: 'BSD', macOS: 'Darwin', iOS: 'Darwin', Linux: 'Unix', Android: 'Linux', NT: null, Windows11: 'NT' };
          test('lineage', () => assertEqual(lineage(tree, 'iOS').join(), 'iOS,Darwin,BSD,Unix'));
          test('root lineage', () => assertEqual(lineage(tree, 'NT').join(), 'NT'));
          test('siblings', () => assertEqual(related(tree, 'macOS', 'iOS'), 'Darwin'));
          test('distant cousins', () => assertEqual(related(tree, 'macOS', 'Android'), 'Unix'));
          test('different families', () => assertEqual(related(tree, 'iOS', 'Windows11'), null));
        `,
        hint: 'Climb from the first system and remember every ancestor; then climb from the second and stop at the first one you have seen.'
      }
    ],
    quiz: [
      { q: 'macOS is built on…', options: ['Linux', 'Darwin, with the XNU kernel and BSD parts', 'Windows NT', 'MS-DOS'], answer: 1, explain: 'iOS shares the same base.' },
      { q: 'Android uses which kernel?', options: ['XNU', 'NT', 'Linux', 'Its own, unrelated to anything'], answer: 2, explain: 'With its own libraries and app runtime on top.' },
      { q: 'Every modern version of Windows runs on…', options: ['The NT kernel', 'MS-DOS', 'Linux', 'BSD'], answer: 0, explain: 'The DOS line ended around 2001.' },
      { q: 'Why is there more than one Linux "distribution"?', options: ['Linux is open source, so anyone can package their own complete system', 'Microsoft makes several', 'Each country has one by law', 'Linux needs one per CPU'], answer: 0, explain: 'Ubuntu, Fedora, Debian and many more.' },
      { q: 'Which system runs most of the world\'s web servers?', options: ['Windows', 'macOS', 'Linux', 'iOS'], answer: 2, explain: 'And almost every supercomputer.' },
      { q: '"Unix-like" means…', options: ['Bought from Bell Labs', 'Behaves like Unix (paths, permissions, commands) even if it shares no original code', 'Runs only on old computers', 'Has no desktop'], answer: 1, explain: 'Linux is the best-known example.' }
    ],
    project: {
      id: 'fam-project',
      kind: 'decision',
      title: 'Explain it to a friend',
      instructions: `<p>A friend owns a Windows laptop, an iPhone and an Android tablet, and their work website runs on a Linux server. They ask: "Are these all completely different, or are some of them related?"</p>`,
      prompts: [
        { label: 'Group their four systems into families and name each kernel', rows: 3 },
        { label: 'Explain why an app from one cannot just be copied to another', rows: 3 },
        { label: 'Name two things all four have in common', rows: 2 }
      ],
      checklist: [
        'Windows = NT family; iPhone = Darwin/XNU; Android tablet and the server = Linux kernel',
        'The iPhone, tablet and server are all in the broad Unix family; Windows is separate',
        'Apps depend on libraries, frameworks and system calls, not just the kernel',
        'Shared ideas: processes, files and folders, users and permissions, drivers, a scheduler'
      ],
      model: `<p><b>Families</b>: the Windows laptop runs the <b>Windows NT</b> kernel. The iPhone runs iOS on <b>Darwin (XNU)</b>, the same base as macOS. The Android tablet and the Linux server both run the <b>Linux</b> kernel. So three of the four are in the broad Unix family, and the tablet and server even share a kernel.</p>
        <p><b>Why apps do not move</b>: an app does not just talk to the kernel. It calls the system\'s libraries and frameworks (Win32 on Windows, UIKit on iOS, the Android runtime), uses that system\'s file formats for programs (.exe, .app, .apk) and often a specific CPU instruction set. Even the tablet and the server, which share a kernel, cannot run each other\'s apps.</p>
        <p><b>In common</b>: all four run processes and threads with a scheduler, use virtual memory, keep files in folders, have users and permissions, and use drivers for their hardware. The ideas from this course apply to every one of them.</p>`,
      hint: 'Group by kernel first, then think about what an app needs beyond the kernel.'
    }
  });
})();
