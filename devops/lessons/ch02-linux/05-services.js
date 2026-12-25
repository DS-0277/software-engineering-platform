window.LESSONS.push({
  id: 'services',
  title: 'Services and logs',
  summary: 'systemd units, restarts, timers, and reading the journal.',
  sections: [
    {
      heading: 'Who starts the café in the morning?',
      html: `
<p>If you start the API from your terminal, it stops when you log out. When the server restarts at night, nobody starts it again. A program that must always run needs a manager.</p>
<p>On most Linux servers this manager is <b>systemd</b>, PID 1. You describe your program in a <b>unit file</b>, and systemd starts it at boot, restarts it when it crashes, and collects everything it prints.</p>
`
    },
    {
      heading: 'The parts of a unit file',
      html: `
<p>A unit file is plain text in <code>/etc/systemd/system/</code>. It has three sections.</p>
`,
      examples: [
        { caption: '/etc/systemd/system/cafe.service', noRun: true, lang: 'ini', code: `[Unit]
Description=Harbour Cafe API
After=network-online.target

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
WorkingDirectory=/srv/cafe
EnvironmentFile=/etc/cafe/api.env
User=cafe
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target` }
      ]
    },
    {
      heading: 'What each line does',
      html: `
<div class="tbl"><table><tr><th>Line</th><th>Meaning</th></tr><tr><td><code>ExecStart=</code></td><td>The command, with the <b>full path</b> of the program</td></tr><tr><td><code>User=</code></td><td>The user it runs as. Without it: root</td></tr><tr><td><code>EnvironmentFile=</code></td><td>Settings from a file, so that passwords are not in the unit</td></tr><tr><td><code>Restart=on-failure</code></td><td>Start again after a crash, but not after a normal stop</td></tr><tr><td><code>WantedBy=multi-user.target</code></td><td>Start at boot, once you have enabled it</td></tr></table></div>
`
    },
    {
      heading: 'Everyday commands',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>Use</th></tr><tr><td><code>systemctl status cafe</code></td><td>Is it running? Shows the last log lines too</td></tr><tr><td><code>systemctl restart cafe</code></td><td>Stop and start</td></tr><tr><td><code>systemctl enable --now cafe</code></td><td>Start now and at every boot</td></tr><tr><td><code>systemctl daemon-reload</code></td><td>Read changed unit files. Easy to forget</td></tr><tr><td><code>journalctl -u cafe -n 50</code></td><td>The last 50 log lines of one service</td></tr><tr><td><code>journalctl -u cafe -f</code></td><td>Follow the log live</td></tr><tr><td><code>journalctl -p err --since today</code></td><td>Only errors, only today</td></tr></table></div>
<p>Your program needs no log file for this. It simply prints to standard output, and systemd stores the lines in the <b>journal</b>. Containers work the same way.</p>
`
    },
    {
      heading: 'Timers',
      html: `
<p>For work that repeats, such as a nightly backup, systemd has <b>timers</b>. A timer unit starts a service unit at certain times: <code>OnCalendar=*-*-* 03:00:00</code>. Older servers use <b>cron</b> for this: one line per job, such as <code>0 3 * * * /srv/backup.sh</code>. Timers are easier to watch, because each run is an ordinary service with its own log.</p>
`,
      tip: 'When a service will not start, read the log <b>before</b> you change anything. Nine times out of ten, the reason is in the last five lines.'
    }
  ],
  exercises: [
    {
      id: 'services-1',
      title: 'Read the journal, then repair',
      instructions: `<p>The API stopped working after somebody "just tidied up" its settings. Find the reason in the journal, repair it, and bring the service back.</p>`,
      kind: 'ops',
      files: {
      '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
EnvironmentFile=/etc/cafe/api.env
User=cafe
Restart=on-failure

[Install]
WantedBy=multi-user.target
`,
      '/etc/cafe/api.env': `DATABASE_URL=postgres://cafe@db/cafe
PRINTER=kitchen-1
`,
      '/etc/cafe/api.env.bak': `DATABASE_URL=postgres://cafe@db/cafe
KITCHEN_PRINTER=kitchen-1
`,
      '/srv/cafe/server.js': `// needs DATABASE_URL and KITCHEN_PRINTER
`
    },
      open: ["/etc/cafe/api.env"],
      boards: ["machine"],
      world: function () { return {cwd: '/etc/cafe', home: '/root', user: 'root',
server: { name: 'harbour-1', users: ['cafe'], dirs: ['/srv/cafe'], start: ['cafe'],
  programs: { '/srv/cafe/server.js': { port: 3000, need: ['DATABASE_URL', 'KITCHEN_PRINTER'], reply: function () { return { status: 200, headers: {}, body: 'ok\n' }; } } } }}; },
      goals: [
      { t: 'You read the service\'s log', f: function (w, h) { return (h.ran(/journalctl|systemctl status/)); } },
      { t: 'The service answers again', f: function (w, h) { return (/ok/.test(h.http('http://localhost:3000/').body || '')); } }
    ],
      hint: '<code>journalctl -u cafe -n 10</code> names the setting that is missing. Compare the two files in this folder.',
      solution: { run: `systemctl status cafe
journalctl -u cafe -n 10
diff api.env api.env.bak
sed -i 's/^PRINTER/KITCHEN_PRINTER/' api.env
systemctl restart cafe
curl localhost:3000/` }
    }
  ],
  quiz: [
    { q: 'You changed a unit file, but the service still behaves as before. What did you forget?', options: ['<code>systemctl enable</code>', '<code>systemctl daemon-reload</code>, and then a restart', '<code>chmod +x</code> on the unit file', 'To log out'], answer: 1, explain: 'systemd keeps its own copy of every unit in memory until you tell it to read them again.' },
    { q: 'What is the difference between <code>start</code> and <code>enable</code>?', options: ['None, they mean the same', '<code>start</code> runs it now, <code>enable</code> runs it at every boot', '<code>enable</code> needs no root rights', '<code>start</code> also restarts it after a crash'], answer: 1, explain: '<code>systemctl enable --now</code> does both.' },
    { q: 'Where should a service write its log messages?', options: ['Into a file in its own folder', 'Into the database', 'To standard output, where systemd collects them', 'Nowhere, logs slow it down'], answer: 2, explain: 'Then every service is read with the same command, and no file fills the disk unseen.' }
  ],
  project:
  {
    id: 'services-p',
    title: 'A backup every night',
    instructions: `<p>Set up a nightly backup with systemd:</p>
<ol><li>A service unit <code>backup.service</code> that runs <code>/srv/backup.sh</code> once. Such a job uses <code>Type=oneshot</code>.</li><li>A timer unit <code>backup.timer</code> that starts it every night at 03:00.</li><li>Enable and start the <b>timer</b>, then run the backup once by hand to prove that it works.</li></ol>`,
    kind: 'ops',
    files: {
    '/srv/backup.sh': `#!/bin/bash
# copies the orders to /srv/backups
`,
    '/etc/systemd/system/backup.service': `[Unit]
Description=

[Service]
`
  },
    open: ["/etc/systemd/system/backup.service"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/systemd/system', home: '/root', user: 'root',
server: { name: 'harbour-1', users: ['cafe'], dirs: ['/srv/cafe'], programs: { '/srv/backup.sh': { say: 'backup written: 412 orders' } } }}; },
    goals: [
    { t: 'backup.service is a oneshot job that runs the script', f: function (w, h) { return (/^Type=oneshot$/m.test(h.file('/etc/systemd/system/backup.service')) && /^ExecStart=\/srv\/backup\.sh$/m.test(h.file('/etc/systemd/system/backup.service'))); } },
    { t: 'The timer runs at 03:00', f: function (w, h) { return (/^OnCalendar=(\*-\*-\* )?0?3:00(:00)?$/m.test(h.file('/etc/systemd/system/backup.timer'))); } },
    { t: 'The timer is enabled', f: function (w, h) { return (h.unit('backup.timer').enabled); } },
    { t: 'The backup ran once', f: function (w, h) { return (/backup written/.test(h.sh('journalctl -u backup').out)); } }
  ],
    hint: 'A timer has the sections <code>[Unit]</code>, <code>[Timer]</code> and <code>[Install]</code>, with <code>WantedBy=timers.target</code> in the last one. <code>cat &gt; backup.timer &lt;&lt;\'EOF\'</code> starts a new file, or press + next to the file name.',
    solution: { files: {
    '/etc/systemd/system/backup.service': `[Unit]
Description=Nightly backup of the orders

[Service]
Type=oneshot
ExecStart=/srv/backup.sh
`,
    '/etc/systemd/system/backup.timer': `[Unit]
Description=Run the backup every night

[Timer]
OnCalendar=*-*-* 03:00:00
Persistent=true

[Install]
WantedBy=timers.target
`
  }, run: `systemctl daemon-reload
systemctl enable --now backup.timer
systemctl start backup.service
journalctl -u backup -n 5
systemctl list-timers` }
  }
});
