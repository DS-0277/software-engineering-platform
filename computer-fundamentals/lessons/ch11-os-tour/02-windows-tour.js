(function () {
  window.LESSONS.push({
    id: 'windows-tour',
    title: 'Windows',
    summary: 'A guided tour of Windows: the desktop, File Explorer, drive letters and backslash paths, the main system folders, programs (.exe, installers, Microsoft Store), the Registry, Settings and Control Panel, Task Manager, PowerShell, Windows Update, Defender, BitLocker and WSL for running Linux.',
    sections: [
      {
        heading: 'The desktop and finding things',
        html: `
          <p>Windows is the most common desktop system. The main pieces:</p>
          <ul>
            <li><b>Start menu</b> (<kbd>Win</kbd> key): apps, search and power options. Typing right after pressing <kbd>Win</kbd> searches apps, settings and files.</li>
            <li><b>Taskbar</b>: running and pinned apps, the clock and the system tray.</li>
            <li><b>File Explorer</b> (<kbd>Win</kbd> + <kbd>E</kbd>): browse files and drives.</li>
            <li><b>Settings</b> (<kbd>Win</kbd> + <kbd>I</kbd>): the modern place for options. The older <b>Control Panel</b> still exists for some advanced settings.</li>
          </ul>
          <p>Useful shortcuts: <kbd>Alt</kbd> + <kbd>Tab</kbd> switches apps, <kbd>Win</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd> takes a screenshot of part of the screen, <kbd>Win</kbd> + <kbd>L</kbd> locks the computer, <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Esc</kbd> opens Task Manager.</p>`
      },
      {
        heading: 'Drives, paths and system folders',
        html: `
          <p>Windows gives each drive or partition a <b>letter</b>. The system drive is almost always <code>C:</code>; a USB stick might be <code>E:</code>. Paths use <b>backslashes</b>: <code>C:\\Users\\ada\\Documents\\report.docx</code>. Names are not case-sensitive: <code>Report.docx</code> and <code>report.docx</code> are the same file.</p>
          <table class="tbl">
            <tr><th>Folder</th><th>What lives there</th></tr>
            <tr><td><code>C:\\Windows</code></td><td>The operating system itself. Do not touch.</td></tr>
            <tr><td><code>C:\\Program Files</code></td><td>Installed apps (and <code>Program Files (x86)</code> for older 32-bit ones).</td></tr>
            <tr><td><code>C:\\Users\\ada</code></td><td>Ada\'s home folder: Desktop, Documents, Downloads, Pictures.</td></tr>
            <tr><td><code>C:\\Users\\ada\\AppData</code></td><td>Hidden app settings and caches for that user.</td></tr>
            <tr><td><code>C:\\ProgramData</code></td><td>Hidden settings shared by all users.</td></tr>
          </table>
          <p>Lines in Windows text files traditionally end with two characters, <b>CR LF</b> (<code>\\r\\n</code>), while macOS and Linux use just <b>LF</b> (<code>\\n</code>). Most editors handle both, but it still trips up scripts and Git.</p>`
      },
      {
        heading: 'Programs, the Registry and settings',
        html: `
          <ul>
            <li>Programs are <b>.exe</b> files (plus <b>.dll</b> libraries). Most arrive through an <b>installer</b> (.exe or .msi) that copies files to Program Files and adds an uninstall entry, or from the <b>Microsoft Store</b>, which installs and updates them for you. <b>winget</b> is a command-line package manager: <code>winget install Mozilla.Firefox</code>.</li>
            <li>The <b>Registry</b> is a large database of settings for Windows and apps, arranged like a folder tree (<code>HKEY_CURRENT_USER\\Software\\...</code>). The Registry Editor (<code>regedit</code>) can change it, but a wrong edit can stop Windows from starting, so only follow instructions you trust.</li>
            <li><b>Services</b> are background programs (printing, updates, antivirus) that start without anyone logging in.</li>
            <li><b>Drivers</b> come mostly through Windows Update; Device Manager shows every device and its driver.</li>
          </ul>`
      },
      {
        heading: 'Task Manager, PowerShell and WSL',
        html: `
          <ul>
            <li><b>Task Manager</b>: processes and how much CPU, memory, disk and network each uses; the Performance tab; Startup apps (turn off apps that slow your login); and End task.</li>
            <li><b>Windows Terminal</b> hosts the shells: <b>PowerShell</b> (modern, passes objects rather than text between commands) and the old <b>Command Prompt</b> (cmd). PowerShell has aliases so <code>ls</code>, <code>cd</code> and <code>cat</code> work much as on Linux.</li>
            <li><b>WSL</b> (Windows Subsystem for Linux) runs a real Linux system (Ubuntu by default) in a lightweight virtual machine, so developers get Linux tools on Windows. Install it with <code>wsl --install</code>.</li>
          </ul>`
      },
      {
        heading: 'Updates and security',
        html: `
          <ul>
            <li><b>Windows Update</b> delivers security fixes monthly (on "Patch Tuesday", the second Tuesday) and bigger feature updates about once a year. Restarting when asked matters: many fixes only take effect after a restart.</li>
            <li><b>Microsoft Defender</b> is built-in antivirus and firewall. For most people it is enough.</li>
            <li><b>User Account Control</b> (UAC) asks before a program gets administrator rights (lesson 10.4). Use a standard account for daily work if you can.</li>
            <li><b>BitLocker</b> (or "Device encryption") encrypts the drive, so a stolen laptop\'s data cannot be read. Keep the recovery key somewhere safe: without it, a hardware change can lock you out.</li>
            <li><b>Restore points</b> and <b>Reset this PC</b> help undo a bad change or start fresh while keeping your files.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Deleting files in C:\\Windows or editing the Registry from random web advice.',
      'Postponing restarts for weeks, so security updates never finish installing.',
      'Turning on BitLocker without saving the recovery key.',
      'Downloading programs from unknown sites instead of the maker\'s site, the Store or winget.',
      'Assuming file names are case-sensitive on Windows (they are not), or not on Linux (they are).'
    ],
    recap: [
      'Start, taskbar, File Explorer and Settings; Win key shortcuts speed everything up.',
      'Drive letters (C:), backslash paths, case-insensitive names, CR LF line endings.',
      'Apps live in Program Files; user data in C:\\Users\\name; hidden settings in AppData and the Registry.',
      'Task Manager for processes and startup apps; PowerShell for scripting; WSL for real Linux.',
      'Windows Update, Defender, UAC and BitLocker keep it safe.'
    ],
    exercises: [
      {
        id: 'win-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Where would you look?',
        instructions: '<p>Where on Windows would you go to do each thing?</p>',
        buckets: ['Task Manager', 'Settings', 'File Explorer'],
        items: [
          { text: 'See which app is using 90% of the CPU', bucket: 'Task Manager', why: 'Processes tab.' },
          { text: 'Stop an app from starting at login', bucket: 'Task Manager', why: 'Startup apps tab (also in Settings → Apps → Startup).' },
          { text: 'Change the display resolution', bucket: 'Settings', why: 'System → Display.' },
          { text: 'Find a file you downloaded yesterday', bucket: 'File Explorer', why: 'Downloads, sorted by date.' },
          { text: 'Check for Windows updates', bucket: 'Settings', why: 'Windows Update.' },
          { text: 'See how much free space drive C: has', bucket: 'File Explorer', why: 'This PC shows each drive.' }
        ],
        hint: 'Running programs, options, or files?'
      },
      {
        id: 'win-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'A developer on Windows',
        instructions: '<p>A student on a Windows laptop needs to follow a course whose instructions use Linux commands like <code>apt install</code> and <code>grep</code>. What is the simplest good option?</p>',
        options: [
          { text: 'Install WSL and use Ubuntu inside Windows', why: 'A real Linux system, one command to install, files shared with Windows.' },
          { text: 'Wipe Windows and install Linux', why: 'Works, but loses Windows apps; overkill for following a course.' },
          { text: 'Type the Linux commands into Command Prompt', why: 'cmd does not have apt or grep.' },
          { text: 'Buy a Mac', why: 'Expensive, and macOS does not have apt either.' }
        ],
        answer: 0,
        hint: 'Windows can run Linux alongside itself.'
      },
      {
        id: 'win-code',
        title: 'Convert Windows paths',
        instructions: `<p>Write <code>toPosix(path)</code> converting a Windows path to the form WSL uses: <code>C:\\Users\\ada\\a.txt</code> becomes <code>/mnt/c/Users/ada/a.txt</code> (lower-case drive letter, forward slashes). A relative path such as <code>docs\\a.txt</code> just gets forward slashes. Also write <code>sameFile(a, b)</code> that returns true when two Windows paths name the same file, remembering that Windows ignores case and that <code>/</code> and <code>\\</code> both work as separators.</p>`,
        starter: `function toPosix(path) {
}

function sameFile(a, b) {
}

console.log(toPosix('C:\\\\Users\\\\ada\\\\a.txt'), sameFile('C:\\\\Temp\\\\A.TXT', 'c:/temp/a.txt'));`,
        solution: `function toPosix(path) {
  const m = path.match(/^([A-Za-z]):[\\\\/](.*)$/);
  if (m) return '/mnt/' + m[1].toLowerCase() + '/' + m[2].replace(/\\\\/g, '/');
  return path.replace(/\\\\/g, '/');
}

function sameFile(a, b) {
  const norm = (p) => p.replace(/\\\\/g, '/').toLowerCase();
  return norm(a) === norm(b);
}

console.log(toPosix('C:\\\\Users\\\\ada\\\\a.txt'), sameFile('C:\\\\Temp\\\\A.TXT', 'c:/temp/a.txt'));`,
        tests: `
          test('drive path', () => assertEqual(toPosix('C:\\\\Users\\\\ada\\\\a.txt'), '/mnt/c/Users/ada/a.txt'));
          test('other drive', () => assertEqual(toPosix('D:\\\\Games'), '/mnt/d/Games'));
          test('relative', () => assertEqual(toPosix('docs\\\\a.txt'), 'docs/a.txt'));
          test('case and slashes', () => assertEqual(sameFile('C:\\\\Temp\\\\A.TXT', 'c:/temp/a.txt'), true));
          test('different files', () => assertEqual(sameFile('C:\\\\a.txt', 'C:\\\\b.txt'), false));
        `,
        hint: 'A regular expression like /^([A-Za-z]):[\\\\/](.*)$/ captures the drive letter and the rest. Remember that one backslash is written "\\\\" inside a JavaScript string.'
      }
    ],
    quiz: [
      { q: 'On Windows, installed programs normally live in…', options: ['C:\\Windows', 'C:\\Program Files', 'C:\\Users\\Public', '/usr/bin'], answer: 1, explain: 'C:\\Windows is the OS itself.' },
      { q: 'What is the Windows Registry?', options: ['A list of registered users', 'A database of settings for Windows and apps', 'The recycle bin', 'A type of driver'], answer: 1, explain: 'Edit with care.' },
      { q: 'Which is true of Windows file names?', options: ['They are case-sensitive', 'They are not case-sensitive', 'They cannot contain spaces', 'They must have 3-letter extensions'], answer: 1, explain: 'Report.docx and report.docx are the same file.' },
      { q: 'WSL lets you…', options: ['Run Android apps', 'Run a real Linux system inside Windows', 'Speed up Wi-Fi', 'Install macOS'], answer: 1, explain: 'wsl --install sets up Ubuntu by default.' },
      { q: 'Why should you keep your BitLocker recovery key?', options: ['To install apps', 'Without it you can be locked out of your own encrypted drive', 'It speeds up boot', 'Windows Update needs it'], answer: 1, explain: 'Store it in your account or on paper.' },
      { q: 'Which shortcut opens Task Manager directly?', options: ['Ctrl + Shift + Esc', 'Win + E', 'Alt + F4', 'Ctrl + C'], answer: 0, explain: 'Win + E opens File Explorer.' }
    ],
    project: {
      id: 'win-project',
      kind: 'decision',
      title: 'Set up a family laptop',
      instructions: `<p>You are setting up a new Windows laptop for a family: two parents and a ten-year-old. It will be used for homework, web browsing, photos and some games.</p>`,
      prompts: [
        { label: 'Which user accounts would you create, and with what rights?', rows: 3 },
        { label: 'Which security settings would you check or turn on?', rows: 3 },
        { label: 'How would you keep it fast and up to date over the years?', rows: 3 }
      ],
      checklist: [
        'One account per person; daily accounts standard, one admin account (or a parent with admin, used carefully)',
        'Family settings / child account for the ten-year-old',
        'Windows Update on, Defender on, BitLocker / device encryption with the recovery key saved',
        'Backups of photos (File History or cloud plus an external drive, 3-2-1)',
        'Install apps from the Store, winget or official sites; trim startup apps in Task Manager'
      ],
      model: `<p><b>Accounts</b>: one account each. The parents get standard accounts for everyday use plus one administrator account (or one parent is an admin who still sees UAC prompts). The child gets a child account with Microsoft family settings: screen time, age limits and purchase approval.</p>
        <p><b>Security</b>: Windows Update on and restarts accepted; Microsoft Defender and the firewall on; device encryption or BitLocker on, with the recovery key saved in the parents\' Microsoft account and printed; a sign-in PIN or Windows Hello for each person.</p>
        <p><b>Over the years</b>: install apps from the Microsoft Store, winget or the maker\'s site only; check Task Manager\'s Startup tab now and then; keep at least 15% of the drive free; back up photos with the 3-2-1 rule (Chapter 7): a cloud copy plus an external drive.</p>`,
      hint: 'Think accounts, then protection, then maintenance.'
    }
  });
})();
