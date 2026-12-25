/* Consoles inside the lessons of chapter 1 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('release-by-hand', {
    text: `<p>You are logged in to the café's server. Release version 1.5.0 by typing the four commands of the runbook, one at a time. Then see what happens when a step goes wrong: copy the broken folder <code>1.6.0-draft</code> and restart again.</p>`,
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
      { t: 'See which version runs', f: function (w, h) { return (h.ran(/curl.*version/)); } },
      { t: 'Version 1.5.0 answers on port 3000', f: function (w, h) { return (/1\.5\.0/.test(h.http('http://localhost:3000/version').body || '')); } }
    ],
    solution: { run: `curl localhost:3000/version
cp releases/1.5.0/* cafe/
systemctl restart cafe
curl localhost:3000/version` }
  });
})();
