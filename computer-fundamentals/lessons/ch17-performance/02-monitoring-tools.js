(function () {
  window.LESSONS.push({
    id: 'monitoring-tools',
    title: 'Seeing What Your Computer Is Doing',
    summary: 'The built-in tools that show where your computer\'s effort goes: Task Manager on Windows, Activity Monitor on macOS, top and htop on Linux, and the phone equivalents. How to read CPU percentages, memory pressure, disk and network activity, and how to end a stuck program safely.',
    sections: [
      {
        heading: 'The tools on each system',
        html: `
          <table class="tbl">
            <tr><th>System</th><th>Tool</th><th>Open it with</th></tr>
            <tr><td>Windows</td><td><b>Task Manager</b> (and Resource Monitor for detail)</td><td><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Esc</kbd></td></tr>
            <tr><td>macOS</td><td><b>Activity Monitor</b></td><td><kbd>Cmd</kbd>+<kbd>Space</kbd>, type "Activity"</td></tr>
            <tr><td>Linux</td><td><b>top</b>, <b>htop</b>, or System Monitor</td><td>Type <code>htop</code> in a terminal</td></tr>
            <tr><td>Android / iOS</td><td>Settings → Battery (and Storage)</td><td>Shows which apps used the most</td></tr>
          </table>
          <p>All of them list <b>processes</b> (Chapter 10): each running program, with how much CPU, memory, disk and network it is using right now. Click a column heading to sort, and the culprit is usually at the top.</p>`
      },
      {
        heading: 'Reading CPU usage',
        html: `
          <ul>
            <li>CPU % is the share of time a process kept the processor busy. Short spikes are normal; a process stuck high for minutes while you are not using it is suspicious.</li>
            <li>On macOS and in <code>top</code>, 100% means <b>one full core</b>, so a busy 8-core machine can show 800%. Task Manager instead shows a share of the whole CPU.</li>
            <li>One core at 100% while others idle means a <b>single-threaded</b> job: more cores will not help it.</li>
            <li>"System idle process" or "kernel_task" at high values usually means idle time or the OS cooling a hot machine, not a problem program.</li>
          </ul>`
      },
      {
        heading: 'Reading memory',
        html: `
          <p>"Memory used: 95%" sounds alarming but often is not. Operating systems deliberately fill spare RAM with <b>cache</b> (recently used files) because empty RAM is wasted RAM; they give it back instantly when an app needs it.</p>
          <ul>
            <li>The signal to watch is <b>memory pressure</b> (macOS graph: green, yellow, red) or Windows "Committed" memory near its limit with lots of disk activity.</li>
            <li>High <b>swap</b> or "compressed" memory means RAM ran out and the OS is using the disk (Chapter 6). That is when things feel sluggish.</li>
            <li>A process whose memory keeps growing for hours has a <b>memory leak</b>; restarting it frees the memory.</li>
          </ul>`
      },
      {
        heading: 'Disk, network and energy',
        html: `
          <ul>
            <li><b>Disk</b>: Task Manager shows "Active time %"; at 100% for long stretches on a hard drive, everything waits. Common causes: updates, antivirus scans, indexing for search, cloud sync.</li>
            <li><b>Network</b>: which process is sending or receiving: a cloud backup or game update can explain a slow connection for everyone.</li>
            <li><b>Energy / battery</b>: Activity Monitor\'s Energy tab and the phone battery page show which apps drain power, often the same ones using CPU in the background.</li>
            <li><b>Start-up</b>: Task Manager\'s Startup apps tab and macOS Login Items list programs that launch with the computer (Lesson 3).</li>
          </ul>`
      },
      {
        heading: 'Ending a stuck program',
        html: `
          <p>When an app is marked "Not responding" or the spinning wheel will not stop:</p>
          <ol>
            <li>Wait 30 seconds; it may be busy, not stuck.</li>
            <li>Save work in other apps.</li>
            <li>Select it and choose <b>End task</b> (Windows), <b>Force Quit</b> (macOS, <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>Esc</kbd>), or <code>kill</code> its process ID (Linux; <code>kill -9</code> only if a normal kill fails).</li>
          </ol>
          <p>Force-quitting loses unsaved work in that app. Do not end processes you do not recognise that belong to the system: look the name up first.</p>`
      }
    ],
    mistakes: [
      'Panicking about "95% memory used" when most of it is cache.',
      'Reading 400% CPU on a Mac as an error (it is four cores).',
      'Force-quitting system processes you do not recognise.',
      'Not sorting the list by the resource you care about.',
      'Forgetting background jobs like updates, backups and indexing.'
    ],
    recap: [
      'Task Manager, Activity Monitor and htop show processes and resource use.',
      'Sort by CPU, memory, disk or network to find the culprit.',
      'Memory pressure and swap matter more than "memory used".',
      'Background updates, scans and sync often explain sudden slowness.',
      'End task / Force Quit stops a stuck app but loses its unsaved work.'
    ],
    exercises: [
      {
        id: 'mon-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Read the Activity Monitor',
        instructions: '<p>Activity Monitor shows: memory used 15.2 of 16 GB, memory pressure <b>green</b>, swap used 0 bytes, "Cached files" 6 GB. The Mac feels fine. What is going on?</p>',
        options: [
          { text: 'Nothing is wrong: spare RAM is being used as a file cache and will be freed when needed', why: 'Correct. Green pressure and no swap mean plenty of memory.' },
          { text: 'RAM is almost full; buy more', why: 'Most of it is cache; pressure is green.' },
          { text: 'There is a memory leak', why: 'A leak shows as one process growing and pressure rising.' },
          { text: 'The disk is failing', why: 'Nothing here points to the disk.' }
        ],
        answer: 0,
        hint: 'Which number shows real shortage?'
      },
      {
        id: 'mon-code',
        title: 'Find the culprit',
        instructions: `<p>Processes are <code>{ name, cpu, memMB, system }</code> where <code>cpu</code> is a percentage of one core. Write <code>topBy(procs, key, n)</code> returning the names of the top <code>n</code> processes sorted by <code>key</code> (largest first). Then write <code>suspects(procs)</code> returning the names of non-system processes using more than 80% CPU <b>or</b> more than 2000 MB, sorted alphabetically.</p>`,
        starter: `function topBy(procs, key, n) {
}

function suspects(procs) {
}

const ps = [
  { name: 'Chrome Helper', cpu: 95, memMB: 900, system: false },
  { name: 'kernel_task', cpu: 120, memMB: 3000, system: true },
  { name: 'Photos', cpu: 3, memMB: 2500, system: false },
  { name: 'Music', cpu: 1, memMB: 200, system: false }
];
console.log(topBy(ps, 'cpu', 2), suspects(ps));`,
        solution: `function topBy(procs, key, n) {
  return procs.slice().sort((a, b) => b[key] - a[key]).slice(0, n).map((p) => p.name);
}

function suspects(procs) {
  return procs.filter((p) => !p.system && (p.cpu > 80 || p.memMB > 2000)).map((p) => p.name).sort();
}

const ps = [
  { name: 'Chrome Helper', cpu: 95, memMB: 900, system: false },
  { name: 'kernel_task', cpu: 120, memMB: 3000, system: true },
  { name: 'Photos', cpu: 3, memMB: 2500, system: false },
  { name: 'Music', cpu: 1, memMB: 200, system: false }
];
console.log(topBy(ps, 'cpu', 2), suspects(ps));`,
        tests: `
          const ps = [{ name: 'Chrome Helper', cpu: 95, memMB: 900, system: false }, { name: 'kernel_task', cpu: 120, memMB: 3000, system: true }, { name: 'Photos', cpu: 3, memMB: 2500, system: false }, { name: 'Music', cpu: 1, memMB: 200, system: false }];
          test('top cpu', () => assertEqual(topBy(ps, 'cpu', 2), ['kernel_task', 'Chrome Helper']));
          test('top mem', () => assertEqual(topBy(ps, 'memMB', 1), ['kernel_task']));
          test('suspects', () => assertEqual(suspects(ps), ['Chrome Helper', 'Photos']));
          test('no change to input', () => { topBy(ps, 'cpu', 4); assertEqual(ps[0].name, 'Chrome Helper'); });
          test('none', () => assertEqual(suspects([{ name: 'a', cpu: 5, memMB: 5, system: false }]), []));
        `,
        hint: 'Copy before sorting; filter on the two conditions.'
      },
      {
        id: 'mon-order',
        kind: 'scenario',
        type: 'order',
        title: 'An app has frozen',
        instructions: '<p>Put the steps in a sensible order.</p>',
        items: [
          'Wait about 30 seconds in case it is just busy',
          'Save your work in other open apps',
          'Open Task Manager or Force Quit',
          'End the frozen app',
          'Reopen it and check for recovered documents'
        ],
        hint: 'Be patient, protect other work, then force it.'
      }
    ],
    quiz: [
      { q: 'How do you open Task Manager on Windows directly?', options: ['Ctrl+Shift+Esc', 'Alt+F4', 'Win+L', 'Ctrl+C'], answer: 0, explain: 'Ctrl+Alt+Del also offers it.' },
      { q: 'On a Mac, a process shows 300% CPU. That means…', options: ['An error', 'It is using about three cores fully', 'It uses 3 GB', 'It is frozen'], answer: 1, explain: '100% = one core.' },
      { q: 'Which best shows that a computer really needs more RAM?', options: ['Memory used 90%', 'High memory pressure and lots of swap', 'Many processes', 'A big disk'], answer: 1, explain: 'Cache makes "used" look high.' },
      { q: 'A process\'s memory grows steadily for hours. This suggests…', options: ['A memory leak', 'A fast CPU', 'A network problem', 'Normal caching'], answer: 0, explain: 'Restarting it frees the memory.' },
      { q: 'What does Force Quit lose?', options: ['Nothing', 'Unsaved work in that app', 'All files on the disk', 'Your user account'], answer: 1, explain: 'Save other apps first.' }
    ],
    project: {
      id: 'mon-project',
      kind: 'decision',
      title: 'A guided tour for a friend',
      instructions: '<p>Write short instructions for a friend (pick Windows or macOS) to find out why their computer is slow, using only the built-in monitor. Assume they have never opened it.</p>',
      prompts: [
        { label: 'How to open it', rows: 2 },
        { label: 'What to sort by and what to look for', rows: 4 },
        { label: 'What is normal and what is not', rows: 3 },
        { label: 'When to end a process and when not to', rows: 2 }
      ],
      checklist: [
        'Exact way to open the tool',
        'Sort by CPU, then memory, then disk',
        'Explains cache vs real memory shortage',
        'Mentions background updates, sync and scans',
        'Warns about ending unknown system processes'
      ],
      model: '<p><b>Open:</b> press Ctrl+Shift+Esc (Windows), click "More details".</p><p><b>Look:</b> click the CPU column to sort; anything near the top using lots of CPU while you are idle is a suspect. Repeat for Memory and Disk. On the Performance tab, check which graph sits near 100%.</p><p><b>Normal:</b> short spikes; memory mostly used by cache; Windows Update or antivirus busy for a while after start-up. <b>Not normal:</b> an app you are not using pinned high for minutes, disk at 100% for ages, memory "in use" close to the total.</p><p><b>Ending:</b> End task only on your own apps after saving work; search the name of anything unfamiliar before touching it.</p>',
      hint: 'Write it as numbered, specific steps.'
    }
  });
})();
