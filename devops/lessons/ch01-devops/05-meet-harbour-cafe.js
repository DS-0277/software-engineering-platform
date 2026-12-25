window.LESSONS.push({
  id: 'meet-harbour-cafe',
  title: 'Meet Harbour Café',
  summary: 'The app you will take from a manual release to a cluster, and its very first deployment by hand.',
  sections: [
    {
      heading: 'The parts of the app',
      html: `
<p><b>Harbour Café</b> sells coffee and buns by the water. Guests order on a small website. It is a simple app, but it has the same parts as much larger ones:</p>
<div class="tbl"><table><tr><th>Part</th><th>Job</th></tr><tr><td>Website</td><td>Shows the menu and sends orders. Just files, served by Nginx</td></tr><tr><td>API</td><td>Answers questions and takes orders. A Node.js program on port 3000</td></tr><tr><td>Worker</td><td>Takes new orders from the database and tells the kitchen</td></tr><tr><td>Database</td><td>PostgreSQL. Remembers the menu and all orders</td></tr></table></div>
<p>You do not have to know Node.js. You will meet the code only where it matters for running it: which port, which settings, how it stops.</p>
`
    },
    {
      heading: 'The first release, by hand',
      html: `
<p>Today the café has one server. Maya releases a new version by typing commands from a page in the wiki, the <b>runbook</b>. Try it yourself below. The server has the versions in <code>/srv/releases</code>, and the running one in <code>/srv/cafe</code>.</p>
<p>On a Linux server, long-running programs are managed by a tool called <code>systemctl</code>. Chapter 2 explains it properly. For now you need only this: <code>systemctl restart cafe</code> starts the program again with whatever is in <code>/srv/cafe</code>.</p>
`
    },
    {
      heading: 'What is wrong with this?',
      html: `
<p>It worked, so what is the problem? Think about the fiftieth release, on a Friday evening:</p>
<ul><li><b>Nobody tested</b> the files that were copied. They might come from someone's laptop, with an unfinished change in them.</li><li><b>The site was down</b> between stopping the old program and starting the new one.</li><li><b>There is no record</b> of who released what and when.</li><li><b>Going back</b> depends on someone having kept the old files.</li><li><b>Only Maya</b> can do it, and Maya has a holiday coming.</li></ul>
<p>Every chapter of this course removes one of these problems. At the end, a merged change reaches a cluster by itself, tested, signed, watched, and undone automatically when it misbehaves.</p>
<div class="home-box"><b>Look at real tools</b><p>If you like to try things on your own machine too, this course adds green boxes such as this one. They are optional. You need a terminal, and later Docker and a tool called kind, all of them free. Nothing in the course depends on them.</p></div>
`,
      tip: 'Keep a list of everything you do by hand more than twice. It is the best plan for what to automate next.'
    }
  ],
  exercises: [
    {
      id: 'meet-harbour-cafe-1',
      title: 'Undo a bad release',
      instructions: `<p>Somebody released version 1.5.0 an hour ago, and since then guests see wrong prices. Bring the café back to <b>1.4.0</b>, and prove that it runs.</p>`,
      kind: 'ops',
      files: {
      '/srv/runbook.txt': `Releasing the cafe API
1. curl localhost:3000/version        which version runs now?
2. cp releases/1.5.0/* cafe/          copy the new files
3. systemctl restart cafe             start the new version
4. curl localhost:3000/version        check it
If it goes wrong: copy the old version back and restart.
`,
      '/srv/cafe/server.js': `const version = '1.4.0';
`,
      '/srv/releases/1.4.0/server.js': `const version = '1.4.0';
`,
      '/srv/releases/1.5.0/server.js': `const version = '1.5.0';
`,
      '/srv/releases/1.6.0-draft/server.txt': `const version = '1.6.0';
`,
      '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
User=cafe
Restart=on-failure

[Install]
WantedBy=multi-user.target
`
    },
      open: ["/srv/runbook.txt"],
      boards: ["machine"],
      world: function () { return {cwd: '/srv', home: '/home/maya', user: 'maya',
server: { name: 'harbour-1', users: ['cafe'], dirs: ['/srv/cafe'], start: ['cafe'],
  programs: { '/srv/cafe/server.js': { port: 3000, addr: '0.0.0.0', reply: function (q, w) { return { status: 200, headers: {}, body: '{"version":"' + (/version = '([^']+)'/.exec(w.read('/srv/cafe/server.js')) || [])[1] + '"}\n' }; } } } }}; },
      run: `cp releases/1.5.0/* cafe/
systemctl restart cafe`,
      goals: [
      { t: 'Version 1.4.0 answers again', f: function (w, h) { return (/1\.4\.0/.test(h.http('http://localhost:3000/version').body || '')); } },
      { t: 'You checked the version after the change', f: function (w, h) { return (w.log.some(function (l) { return /version/.test(l.line) && /1\.4\.0/.test(l.out); })); } }
    ],
      hint: 'It is the same runbook, with a different folder.',
      solution: { run: `cp releases/1.4.0/* cafe/
systemctl restart cafe
curl localhost:3000/version` }
    },
    {
      id: 'meet-harbour-cafe-2',
      title: 'Which problem does it solve?',
      instructions: `<p>Each practice removes one weakness of the release by hand. Put it where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Nobody tested it', 'The site is down meanwhile', 'No record of who released what', 'Going back is guesswork', 'Only Maya can do it'],
      items: [
      { text: 'Automatic tests on every change', bucket: 'Nobody tested it', why: 'Chapter 6' },
      { text: 'A build made by a machine, not by a laptop', bucket: 'Nobody tested it', why: 'Chapters 6 and 7' },
      { text: 'Replacing servers one after the other', bucket: 'The site is down meanwhile', why: 'Chapters 12 and 19' },
      { text: 'Every release starts from a commit', bucket: 'No record of who released what', why: 'Chapter 19' },
      { text: 'Versioned packages that never change', bucket: 'Going back is guesswork', why: 'Chapter 7' },
      { text: 'The steps written as code that anyone may run', bucket: 'Only Maya can do it', why: 'Chapters 6 to 8' }
    ]
    }
  ],
  quiz: [
    { q: 'Which part of Harbour Café remembers the orders?', options: ['The website', 'The worker', 'The database', 'Nginx'], answer: 2, explain: 'Everything else can be thrown away and started again. Data needs special care, and you will see that all through the course.' },
    { q: 'During the manual release, why were guests without a site for a moment?', options: ['The files were too large', 'The only running copy was stopped before the new one had started', 'The database was deleted', 'Nginx does not support restarts'], answer: 1, explain: 'With a single copy, a restart is a gap. With several copies you can replace them one at a time.' },
    { q: 'What is a runbook?', options: ['A program that restarts servers', 'Written steps for a task, so that people do it the same way each time', 'A list of employees', 'The log of a server'], answer: 1, explain: 'A runbook is a good start. The next step is to turn it into a script, and then into a pipeline.' }
  ],
  project:
  {
    id: 'meet-harbour-cafe-p',
    title: 'Release with a safety net',
    instructions: `<p>Maya asks you to release <b>1.5.0</b> more carefully than the runbook does:</p>
<ol><li>Keep a copy of what runs now in <code>/srv/previous</code>.</li><li>Release 1.5.0 and check it.</li><li>Write down what you did: add a line with the version to <code>/srv/releases/log.txt</code>.</li></ol>`,
    kind: 'ops',
    files: {
    '/srv/runbook.txt': `Releasing the cafe API
1. curl localhost:3000/version        which version runs now?
2. cp releases/1.5.0/* cafe/          copy the new files
3. systemctl restart cafe             start the new version
4. curl localhost:3000/version        check it
If it goes wrong: copy the old version back and restart.
`,
    '/srv/cafe/server.js': `const version = '1.4.0';
`,
    '/srv/releases/1.4.0/server.js': `const version = '1.4.0';
`,
    '/srv/releases/1.5.0/server.js': `const version = '1.5.0';
`,
    '/srv/releases/1.6.0-draft/server.txt': `const version = '1.6.0';
`,
    '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
User=cafe
Restart=on-failure

[Install]
WantedBy=multi-user.target
`
  },
    open: ["/srv/runbook.txt"],
    boards: ["machine"],
    world: function () { return {cwd: '/srv', home: '/home/maya', user: 'maya',
server: { name: 'harbour-1', users: ['cafe'], dirs: ['/srv/cafe'], start: ['cafe'],
  programs: { '/srv/cafe/server.js': { port: 3000, addr: '0.0.0.0', reply: function (q, w) { return { status: 200, headers: {}, body: '{"version":"' + (/version = '([^']+)'/.exec(w.read('/srv/cafe/server.js')) || [])[1] + '"}\n' }; } } } }}; },
    goals: [
    { t: 'The old version is kept in /srv/previous', f: function (w, h) { return (/1\.4\.0/.test(h.file('/srv/previous/server.js'))); } },
    { t: 'Version 1.5.0 answers', f: function (w, h) { return (/1\.5\.0/.test(h.http('http://localhost:3000/version').body || '')); } },
    { t: 'The log mentions 1.5.0', f: function (w, h) { return (/1\.5\.0/.test(h.file('/srv/releases/log.txt'))); } }
  ],
    done: 'You just wrote the ancestor of a deployment pipeline: keep the old version, release, check, record.',
    hint: '<code>mkdir previous</code> makes a folder, <code>cp cafe/* previous/</code> copies into it, and <code>echo "text" &gt;&gt; file</code> adds a line to a file.',
    solution: { run: `mkdir previous
cp cafe/* previous/
cp releases/1.5.0/* cafe/
systemctl restart cafe
curl localhost:3000/version
echo "released 1.5.0 by hand, tested with curl" >> releases/log.txt` }
  }
});
