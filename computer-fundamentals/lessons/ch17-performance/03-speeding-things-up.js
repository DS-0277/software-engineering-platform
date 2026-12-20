(function () {
  window.LESSONS.push({
    id: 'speeding-things-up',
    title: 'Speeding Things Up',
    summary: 'Practical ways to make a computer faster, cheapest first: restarting, trimming start-up apps, taming browser tabs and extensions, freeing storage, keeping it cool and updated, and when an upgrade (SSD, RAM) or a new machine is the honest answer.',
    sections: [
      {
        heading: 'Free fixes first',
        html: `
          <ol>
            <li><b>Restart.</b> It clears leaked memory, stuck processes and half-installed updates. Many "slow for days" problems are a computer that has not restarted in weeks (sleep is not a restart).</li>
            <li><b>Close what you are not using</b>, especially heavy apps and dozens of browser tabs.</li>
            <li><b>Let updates finish.</b> A computer installing updates or indexing after a big upgrade is slow for a while, then fine.</li>
            <li><b>Check for one runaway process</b> with the monitor from Lesson 2.</li>
          </ol>`
      },
      {
        heading: 'Start-up apps and background helpers',
        html: `
          <p>Many programs add themselves to start-up: chat apps, game launchers, cloud drives, printer helpers, updaters. Each one slows the boot and uses memory all day.</p>
          <ul>
            <li>Windows: Task Manager → <b>Startup apps</b>; it even shows each one\'s start-up impact.</li>
            <li>macOS: System Settings → General → <b>Login Items</b>.</li>
            <li>Linux desktops: "Startup Applications", or systemd services for the experienced.</li>
          </ul>
          <p>Disable what you do not need at start-up; you can still open it later. Leave security software and drivers alone.</p>`
      },
      {
        heading: 'The browser is usually the heaviest app',
        html: `
          <ul>
            <li>Each tab is like a small program with its own memory (Chapter 14). Fifty tabs can use more RAM than everything else together.</li>
            <li>Browsers can put idle tabs to sleep (Chrome Memory Saver, Edge sleeping tabs, Safari does it automatically). Turn it on.</li>
            <li><b>Extensions</b> run on every page. Remove ones you do not use; a single bad one can slow every site (and they are a security risk too).</li>
            <li>The browser\'s own task manager (Chrome: <kbd>Shift</kbd>+<kbd>Esc</kbd>) shows which tab or extension is the hog.</li>
          </ul>`
      },
      {
        heading: 'Storage space and heat',
        html: `
          <ul>
            <li>SSDs slow down when nearly full, and the OS needs free space for swap, updates and temporary files. Keep at least <b>10 to 15% free</b>.</li>
            <li>Big space users: videos, old phone backups, downloads, duplicate photo libraries, games. The built-in storage view (Windows Storage settings, macOS Storage) shows them.</li>
            <li>Do not use "registry cleaners" or "Mac booster" apps: they rarely help and are sometimes malware.</li>
            <li>Keep vents clear and fans dust-free. A laptop on a bed or a dusty desktop will throttle (Lesson 1).</li>
          </ul>`
      },
      {
        heading: 'Upgrade or replace?',
        html: `
          <table class="tbl">
            <tr><th>Symptom</th><th>Best upgrade</th></tr>
            <tr><td>Slow start-up and app launches, hard drive inside</td><td><b>SSD</b>: often the biggest single improvement for an old computer</td></tr>
            <tr><td>Fine with one app, crawls with several; high memory pressure</td><td><b>More RAM</b> (if it is not soldered in)</td></tr>
            <tr><td>Games stutter at the settings you want</td><td>Graphics card (desktop) or lower settings</td></tr>
            <tr><td>CPU pinned on everyday tasks, no more OS updates, battery worn out</td><td>Probably time for a new machine</td></tr>
          </table>
          <p>Many modern laptops (including all recent MacBooks) have soldered RAM and storage, so choose enough when buying. A fresh OS reinstall can help a machine clogged by years of software, but back up first (Chapter 7).</p>`
      }
    ],
    mistakes: [
      'Never restarting, only sleeping.',
      'Keeping dozens of tabs and extensions you never use.',
      'Filling the SSD to the last gigabyte.',
      'Installing "PC cleaner" or "booster" apps.',
      'Buying RAM when the real problem is a hard drive (or vice versa).'
    ],
    recap: [
      'Restart, close unused apps and let updates finish first.',
      'Disable unneeded start-up apps.',
      'Tabs and extensions are often the biggest memory users.',
      'Keep 10 to 15% of storage free and the machine cool.',
      'SSD for slow loading, RAM for memory pressure, new machine when unsupported.'
    ],
    exercises: [
      {
        id: 'tune-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Good idea or bad idea?',
        instructions: '<p>Sort each "speed tip".</p>',
        buckets: ['Good idea', 'Bad idea'],
        items: [
          { text: 'Disable a game launcher from starting with Windows', bucket: 'Good idea', why: 'You can open it when you play.' },
          { text: 'Install a free "Registry Booster Pro"', bucket: 'Bad idea', why: 'Rarely helps, sometimes malware.' },
          { text: 'Restart a laptop that has been sleeping for three weeks', bucket: 'Good idea', why: 'Clears leaks and stuck processes.' },
          { text: 'Disable the antivirus to make it faster', bucket: 'Bad idea', why: 'Security first.' },
          { text: 'Replace an old hard drive with an SSD', bucket: 'Good idea', why: 'The biggest upgrade for old machines.' },
          { text: 'Fill the SSD to 99% to use every gigabyte', bucket: 'Bad idea', why: 'Leaves no room for swap and updates.' },
          { text: 'Remove browser extensions you never use', bucket: 'Good idea', why: 'Faster pages and fewer risks.' }
        ],
        hint: 'Does it remove load safely, or add risk?'
      },
      {
        id: 'tune-code',
        title: 'Plan the start-up list',
        instructions: `<p>Start-up items are <code>{ name, impactMs, needed }</code>. Write <code>bootTime(items, baseMs)</code> returning <code>baseMs</code> plus the impact of every item. Then write <code>trim(items)</code> returning a new list with only the <code>needed</code> items, and <code>saved(items)</code> returning how many milliseconds trimming would save.</p>`,
        starter: `function bootTime(items, baseMs) {
}

function trim(items) {
}

function saved(items) {
}

const s = [
  { name: 'Antivirus', impactMs: 900, needed: true },
  { name: 'Game launcher', impactMs: 2500, needed: false },
  { name: 'Chat app', impactMs: 1200, needed: false },
  { name: 'Audio driver', impactMs: 300, needed: true }
];
console.log(bootTime(s, 8000), bootTime(trim(s), 8000), saved(s));`,
        solution: `function bootTime(items, baseMs) {
  return items.reduce((sum, i) => sum + i.impactMs, baseMs);
}

function trim(items) {
  return items.filter((i) => i.needed);
}

function saved(items) {
  return bootTime(items, 0) - bootTime(trim(items), 0);
}

const s = [
  { name: 'Antivirus', impactMs: 900, needed: true },
  { name: 'Game launcher', impactMs: 2500, needed: false },
  { name: 'Chat app', impactMs: 1200, needed: false },
  { name: 'Audio driver', impactMs: 300, needed: true }
];
console.log(bootTime(s, 8000), bootTime(trim(s), 8000), saved(s));`,
        tests: `
          const s = [{ name: 'Antivirus', impactMs: 900, needed: true }, { name: 'Game launcher', impactMs: 2500, needed: false }, { name: 'Chat app', impactMs: 1200, needed: false }, { name: 'Audio driver', impactMs: 300, needed: true }];
          test('boot', () => assertEqual(bootTime(s, 8000), 12900));
          test('trimmed', () => assertEqual(bootTime(trim(s), 8000), 9200));
          test('saved', () => assertEqual(saved(s), 3700));
          test('keeps needed', () => assertEqual(trim(s).map((i) => i.name), ['Antivirus', 'Audio driver']));
          test('empty', () => assertEqual(bootTime([], 5000), 5000));
        `,
        hint: 'reduce for the sum, filter for trimming.'
      }
    ],
    quiz: [
      { q: 'What is usually the best single upgrade for an old laptop with a hard drive?', options: ['A new keyboard', 'An SSD', 'A bigger screen', 'A faster mouse'], answer: 1, explain: 'Huge gains in start-up and loading.' },
      { q: 'Why does restarting often help?', options: ['It cleans dust', 'It clears leaked memory and stuck processes and finishes updates', 'It deletes files', 'It upgrades the CPU'], answer: 1, explain: 'Sleep is not a restart.' },
      { q: 'How much free space should you keep on an SSD?', options: ['None', 'About 10 to 15%', 'Exactly 1 GB', '90%'], answer: 1, explain: 'For swap, updates and performance.' },
      { q: 'Where do you turn off start-up apps on Windows?', options: ['Task Manager → Startup apps', 'Paint', 'Recycle Bin', 'BIOS only'], answer: 0, explain: 'It even shows start-up impact.' },
      { q: '"Mac Booster" and "Registry Cleaner" apps…', options: ['Are essential', 'Rarely help and are sometimes malware', 'Double your speed', 'Are built in'], answer: 1, explain: 'Avoid them.' }
    ],
    project: {
      id: 'tune-project',
      kind: 'decision',
      title: 'A speed-up plan within a budget',
      instructions: '<p>A student\'s 2018 Windows laptop (hard drive, 8 GB RAM, 92% full, 14 start-up apps, Chrome with 60 tabs and 12 extensions) is "unbearably slow". They have £60. Write a plan, cheapest steps first, saying how to check each one helped.</p>',
      prompts: [
        { label: 'Free steps, in order', rows: 5 },
        { label: 'What to spend the £60 on and why', rows: 3 },
        { label: 'How to measure the improvement', rows: 2 }
      ],
      checklist: [
        'Restart and let updates finish',
        'Trim start-up apps',
        'Tame tabs and extensions; enable sleeping tabs',
        'Free storage to 15%+',
        'Spend on an SSD (biggest gain for a hard drive)',
        'Measure start-up time and app launch before and after'
      ],
      model: '<p><b>Free:</b> 1) restart and install pending updates; 2) disable game launchers, chat apps and updaters in Startup apps; 3) bookmark and close most tabs, turn on Memory Saver, remove unused extensions; 4) move videos and old backups to an external drive or cloud to get below 85% full; 5) check Task Manager for a runaway process.</p><p><b>£60:</b> a 500 GB SSD, cloning the old drive. With a hard drive, that is the bottleneck; 8 GB RAM is fine once tabs are under control.</p><p><b>Measure:</b> time from power button to usable desktop and how long Chrome takes to open, before and after each step.</p>',
      hint: 'Free steps first, then the upgrade that fixes the bottleneck.'
    }
  });
})();
