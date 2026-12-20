(function () {
  window.LESSONS.push({
    id: 'macos-tour',
    title: 'macOS',
    summary: 'A guided tour of macOS: the menu bar, Dock, Finder and Spotlight, the Unix folder tree under the hood, apps as .app bundles, installing from the App Store, disk images and Homebrew, Gatekeeper and other security layers, Time Machine, Activity Monitor and the Terminal, and Apple silicon with Rosetta.',
    sections: [
      {
        heading: 'Menu bar, Dock, Finder and Spotlight',
        html: `
          <ul>
            <li>The <b>menu bar</b> at the top always belongs to the app in front. Unlike Windows, each window does not have its own menus.</li>
            <li>The <b>Dock</b> holds favourite and running apps (a small dot means running).</li>
            <li><b>Finder</b> is the file browser and is always running.</li>
            <li><b>Spotlight</b> (<kbd>⌘</kbd> + <kbd>Space</kbd>) searches apps, files, settings and more; it is the fastest way to open anything.</li>
            <li><b>System Settings</b> holds the options.</li>
          </ul>
          <p>The <kbd>⌘</kbd> (Command) key does most of what <kbd>Ctrl</kbd> does on Windows: <kbd>⌘</kbd> + <kbd>C</kbd> copies, <kbd>⌘</kbd> + <kbd>Q</kbd> quits an app (closing its last window often leaves the app running), <kbd>⌘</kbd> + <kbd>Tab</kbd> switches apps, <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>4</kbd> captures part of the screen.</p>`
      },
      {
        heading: 'Unix underneath',
        html: `
          <p>macOS is a certified Unix (lesson 1). There are no drive letters: everything hangs off one tree starting at <code>/</code>, and other drives appear under <code>/Volumes</code>. Paths use forward slashes.</p>
          <table class="tbl">
            <tr><th>Folder</th><th>What lives there</th></tr>
            <tr><td><code>/Applications</code></td><td>Apps for everyone.</td></tr>
            <tr><td><code>/Users/ada</code> (<code>~</code>)</td><td>Ada\'s home: Desktop, Documents, Downloads.</td></tr>
            <tr><td><code>~/Library</code></td><td>Hidden per-user app settings, caches and support files.</td></tr>
            <tr><td><code>/System</code></td><td>The operating system, on a sealed read-only volume.</td></tr>
            <tr><td><code>/usr</code>, <code>/bin</code>, <code>/etc</code></td><td>Unix tools and settings, hidden in Finder.</td></tr>
          </table>
          <p>The default file system is <b>APFS</b>. By default it is <b>case-insensitive</b> (like Windows, unlike Linux) but remembers the case you typed. The system lives on a <b>sealed, read-only</b> volume, so even an administrator cannot accidentally break it.</p>`
      },
      {
        heading: 'Apps, bundles and installing',
        html: `
          <p>A Mac app looks like one file, <code>Safari.app</code>, but it is really a <b>bundle</b>: a folder with a fixed layout (<code>Contents/MacOS</code> for the program, <code>Contents/Resources</code> for images and translations, <code>Info.plist</code> describing it). Finder shows it as one icon; right-click → Show Package Contents opens it.</p>
          <ul>
            <li>The <b>Mac App Store</b>: apps reviewed by Apple and sandboxed, updated automatically.</li>
            <li><b>Disk images</b> (<code>.dmg</code>): download, open, and drag the app into Applications. To uninstall, drag it to the Trash (some leave settings in <code>~/Library</code>).</li>
            <li><b>Packages</b> (<code>.pkg</code>): installers for apps that need to put files in several places.</li>
            <li><b>Homebrew</b>: the popular command-line package manager for developers: <code>brew install git</code>.</li>
          </ul>`
      },
      {
        heading: 'Security and backups',
        html: `
          <ul>
            <li><b>Gatekeeper</b> checks that a downloaded app is signed by a known developer and <b>notarized</b> (scanned by Apple). Unknown apps are blocked unless you explicitly allow them in System Settings.</li>
            <li><b>Privacy permissions</b>: apps must ask before using the camera, microphone, screen recording or your Documents and Desktop folders.</li>
            <li><b>System Integrity Protection</b> and the sealed system volume protect the OS files even from administrators.</li>
            <li><b>FileVault</b> encrypts the whole drive; on Apple silicon, the drive is encrypted in hardware all the time and FileVault ties the key to your password.</li>
            <li><b>Time Machine</b> backs up hourly to an external drive or network disk and lets you browse back in time to restore a file or the whole Mac.</li>
          </ul>`
      },
      {
        heading: 'Activity Monitor, Terminal and Apple silicon',
        html: `
          <ul>
            <li><b>Activity Monitor</b> is the Mac\'s Task Manager: CPU, Memory (watch <b>Memory Pressure</b> rather than "used"), Energy, Disk and Network. <b>Force Quit</b> is <kbd>⌘</kbd> + <kbd>⌥</kbd> + <kbd>Esc</kbd>.</li>
            <li><b>Terminal</b> runs the <b>zsh</b> shell. Unix commands from lesson 10.6 work as they do on Linux, with small differences (macOS ships BSD versions of some tools).</li>
            <li><b>Apple silicon</b> (M-series chips) uses the ARM instruction set, not x86. Since 2020 every new Mac has used it. <b>Rosetta 2</b> translated older Intel apps so they still ran; most apps are now built natively for ARM ("universal" apps include both).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Thinking closing a window quits a Mac app: use ⌘ + Q.',
      'Running apps straight from the .dmg instead of dragging them into Applications.',
      'Clicking through every Gatekeeper warning to open an unknown download.',
      'Reading "memory used" in Activity Monitor as a problem: macOS fills spare RAM with cache; watch Memory Pressure.',
      'Having no Time Machine (or other) backup.'
    ],
    recap: [
      'Menu bar per app, Dock, Finder, Spotlight (⌘ + Space), System Settings.',
      'One Unix tree from /, drives in /Volumes, APFS (case-insensitive by default), sealed system volume.',
      'Apps are .app bundles: install from the App Store, .dmg (drag to Applications), .pkg or Homebrew.',
      'Gatekeeper, notarization, privacy prompts, SIP and FileVault for safety; Time Machine for backups.',
      'Activity Monitor and Terminal (zsh); Apple silicon is ARM, with Rosetta for old Intel apps.'
    ],
    exercises: [
      {
        id: 'mac-order',
        kind: 'scenario',
        type: 'order',
        title: 'Install an app from a disk image',
        instructions: '<p>Put the steps for installing an app from a downloaded .dmg in order.</p>',
        items: [
          'Download the .dmg from the developer\'s official site',
          'Double-click the .dmg to open (mount) it',
          'Drag the app icon into the Applications folder',
          'Eject the disk image and delete the .dmg',
          'Open the app from Applications; Gatekeeper checks its signature the first time'
        ],
        hint: 'Get it, open it, copy it, clean up, run it.'
      },
      {
        id: 'mac-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Which macOS tool?',
        instructions: '<p>Ada\'s Mac feels slow and the fan is loud. What should she open first?</p>',
        options: [
          { text: 'Activity Monitor, sorted by % CPU', why: 'It shows which process is working hard.' },
          { text: 'Time Machine', why: 'That is for backups.' },
          { text: 'Disk Utility to erase the drive', why: 'Destructive and premature.' },
          { text: 'Gatekeeper settings', why: 'Unrelated to speed.' }
        ],
        answer: 0,
        hint: 'Find out what is using the CPU.'
      },
      {
        id: 'mac-code',
        title: 'Read an app bundle',
        instructions: `<p>A bundle is given as a list of paths inside it, such as <code>'Contents/MacOS/Notes'</code>. Write <code>bundleInfo(paths)</code> returning <code>{ executable, resources, hasPlist }</code>: the name of the file directly in <code>Contents/MacOS/</code> (or <code>null</code>), the number of files anywhere under <code>Contents/Resources/</code>, and whether <code>Contents/Info.plist</code> exists. Then write <code>isValidApp(paths)</code>: true only when there is an executable and an Info.plist.</p>`,
        starter: `function bundleInfo(paths) {
}

function isValidApp(paths) {
}

const notes = ['Contents/Info.plist', 'Contents/MacOS/Notes', 'Contents/Resources/icon.icns', 'Contents/Resources/en.lproj/Main.strings'];
console.log(bundleInfo(notes), isValidApp(notes));`,
        solution: `function bundleInfo(paths) {
  const exe = paths.find((p) => /^Contents\\/MacOS\\/[^/]+$/.test(p));
  return {
    executable: exe ? exe.split('/').pop() : null,
    resources: paths.filter((p) => p.startsWith('Contents/Resources/')).length,
    hasPlist: paths.includes('Contents/Info.plist')
  };
}

function isValidApp(paths) {
  const i = bundleInfo(paths);
  return i.executable !== null && i.hasPlist;
}

const notes = ['Contents/Info.plist', 'Contents/MacOS/Notes', 'Contents/Resources/icon.icns', 'Contents/Resources/en.lproj/Main.strings'];
console.log(bundleInfo(notes), isValidApp(notes));`,
        tests: `
          const notes = ['Contents/Info.plist', 'Contents/MacOS/Notes', 'Contents/Resources/icon.icns', 'Contents/Resources/en.lproj/Main.strings'];
          test('executable', () => assertEqual(bundleInfo(notes).executable, 'Notes'));
          test('resources', () => assertEqual(bundleInfo(notes).resources, 2));
          test('plist', () => assertEqual(bundleInfo(notes).hasPlist, true));
          test('valid', () => assertEqual(isValidApp(notes), true));
          test('missing executable', () => assertEqual(isValidApp(['Contents/Info.plist', 'Contents/Resources/a.png']), false));
        `,
        hint: 'A regular expression such as /^Contents\\/MacOS\\/[^/]+$/ matches a file directly in that folder.'
      }
    ],
    quiz: [
      { q: 'Where do other drives appear on a Mac?', options: ['As D:, E:...', 'Under /Volumes', 'In /System', 'They cannot be used'], answer: 1, explain: 'One tree, no drive letters.' },
      { q: 'A Mac .app is really…', options: ['A single binary file', 'A folder (bundle) with the program, resources and Info.plist', 'A zip file', 'A shortcut'], answer: 1, explain: 'Show Package Contents opens it.' },
      { q: 'What does Gatekeeper do?', options: ['Backs up files', 'Checks downloaded apps are signed and notarized before they run', 'Manages Wi-Fi', 'Encrypts the drive'], answer: 1, explain: 'FileVault encrypts; Time Machine backs up.' },
      { q: 'Closing the last window of a Mac app…', options: ['Always quits it', 'Often leaves the app running; ⌘ + Q quits', 'Deletes it', 'Restarts the Mac'], answer: 1, explain: 'A dot under the Dock icon means it is still running.' },
      { q: 'Apple silicon Macs use which instruction set?', options: ['x86', 'ARM', 'RISC-V', 'PowerPC'], answer: 1, explain: 'Rosetta 2 translated older x86 apps.' },
      { q: 'Time Machine is…', options: ['A clock app', 'Built-in hourly backup you can browse back through', 'A scheduler', 'A virus scanner'], answer: 1, explain: 'Use an external or network drive.' }
    ],
    project: {
      id: 'mac-project',
      kind: 'decision',
      title: 'Switching from Windows to a Mac',
      instructions: `<p>A friend who has used Windows for years has just bought a Mac. They are confused and a bit frustrated after the first day.</p>`,
      prompts: [
        { label: 'List the five biggest differences you would explain first', rows: 4 },
        { label: 'Which settings or tools would you set up for them on day one?', rows: 3 },
        { label: 'What stays the same, so they can relax?', rows: 2 }
      ],
      checklist: [
        '⌘ instead of Ctrl for shortcuts; ⌘ + Q to quit; menu bar at the top for the front app',
        'Finder and Spotlight instead of File Explorer and Start; no drive letters',
        'Installing: App Store or drag from .dmg to Applications; uninstall by dragging to Trash',
        'Day one: Time Machine, FileVault, updates, Spotlight habit, trackpad settings',
        'Same ideas: files and folders, users, apps, browser, cloud services'
      ],
      model: `<p><b>Differences</b>: (1) <kbd>⌘</kbd> does what <kbd>Ctrl</kbd> did; (2) the menu bar at the top belongs to the front app, and closing a window does not quit the app (<kbd>⌘</kbd> + <kbd>Q</kbd> does); (3) Finder replaces File Explorer and Spotlight (<kbd>⌘</kbd> + <kbd>Space</kbd>) replaces the Start search; (4) there are no drive letters, and USB drives appear on the desktop and in <code>/Volumes</code>; (5) installing usually means the App Store or dragging an app from a .dmg into Applications, and uninstalling means dragging it to the Trash.</p>
        <p><b>Day one</b>: turn on Time Machine with an external drive, check FileVault is on, install updates, show Spotlight, set up the trackpad gestures and right-click, and add their favourite apps to the Dock.</p>
        <p><b>The same</b>: files and folders, user accounts, browsers, office apps, cloud storage and most websites work exactly as before. Their skills transfer; only the shortcuts and locations move.</p>`,
      hint: 'Shortcuts, windows, files, installing, then safety settings.'
    }
  });
})();
