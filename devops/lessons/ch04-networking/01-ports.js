window.LESSONS.push({
  id: 'ports',
  title: 'Ports, sockets and who is listening',
  summary: 'Addresses, localhost and 0.0.0.0, and how to see which program waits on which port.',
  sections: [
    {
      heading: 'An address and a door',
      html: `
<p>To reach a program on another machine, you need two things: the <b>address</b> of the machine (<code>10.0.0.11</code>) and the number of a door, the <b>port</b> (<code>3000</code>). A program that waits behind a door is said to <b>listen</b>.</p>
<p>Some doors have customary numbers: 22 for SSH, 80 for HTTP, 443 for HTTPS, 5432 for PostgreSQL. Ports below 1024 are reserved for programs with special rights.</p>
<p>This chapter covers what an operator needs every week. The basics of how networks work are in the networking chapter of <a href="../computer-fundamentals/index.html">Computer Fundamentals</a>.</p>
`
    },
    {
      heading: 'Which address does it listen on?',
      html: `
<p>A program chooses not only a port but also an address to listen on. This detail causes more confusion than any other:</p>
<div class="tbl"><table><tr><th>It listens on</th><th>Who can reach it</th></tr><tr><td><code>127.0.0.1</code> (localhost)</td><td>Only programs on the <b>same</b> machine</td></tr><tr><td><code>10.0.0.11</code></td><td>Whoever can reach this one address</td></tr><tr><td><code>0.0.0.0</code> or <code>*</code></td><td>Everybody who can reach the machine on any address</td></tr></table></div>
<p>"It works on the server but not from my laptop" often means: it listens on <code>127.0.0.1</code>. For a database this can be exactly what you want. Later you will meet the same trap inside containers, where every container has a localhost of its own.</p>
`
    },
    {
      heading: 'Seeing it',
      html: `
<div class="tbl"><table><tr><th>Command</th><th>Shows</th></tr><tr><td><code>ss -tlnp</code></td><td>Every listening TCP port, with address and program</td></tr><tr><td><code>curl -v http://host:3000/</code></td><td>Whether an HTTP server answers, and what</td></tr><tr><td><code>nc -zv host 5432</code></td><td>Whether a port is open, for any kind of program</td></tr></table></div>
<p>In <code>ss -tlnp</code>, the letters mean: <b>t</b>cp, <b>l</b>istening, <b>n</b>umbers instead of names, and the <b>p</b>rogram.</p>
`,
      tip: 'Learn <code>ss -tlnp</code> by heart. In an incident it answers in one second what people discuss for ten minutes.'
    }
  ],
  exercises: [
    {
      id: 'ports-1',
      title: 'It works on the server',
      instructions: `<p>The till in the kitchen cannot reach the API on <code>http://harbour-1:3000/</code>. On the server itself it works. Find out why, and repair it. The unit file reads its settings from <code>/etc/cafe/api.env</code>; the program understands <code>HOST</code> and <code>PORT</code>.</p>`,
      kind: 'ops',
      files: {
      '/etc/cafe/api.env': `HOST=127.0.0.1
PORT=3000
`,
      '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
EnvironmentFile=/etc/cafe/api.env
User=cafe

[Install]
WantedBy=multi-user.target
`
    },
      open: ["/etc/cafe/api.env"],
      boards: ["machine"],
      world: function () { return {cwd: '/etc/cafe', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '10.0.0.11', users: ['cafe'], dirs: ['/srv/cafe'], start: ['cafe'], programs: { '/srv/cafe/server.js': { port: 3000, addr: '127.0.0.1', reply: function () { return { status: 200, headers: {}, body: 'menu\n' }; } } } }}; },
      goals: [
      { t: 'You looked at the listening ports', f: function (w, h) { return (h.ran(/^\s*(sudo )?ss /)); } },
      { t: 'The API answers under the name harbour-1', f: function (w, h) { return (/menu/.test(h.http('http://harbour-1:3000/').body || '')); } }
    ],
      hint: 'Compare <code>curl localhost:3000</code> with <code>curl harbour-1:3000</code>, then look at the address in <code>ss -tlnp</code>. A changed setting needs a restart.',
      solution: { run: `curl localhost:3000/
curl harbour-1:3000/
ss -tlnp
sed -i 's/HOST=.*/HOST=0.0.0.0/' api.env
systemctl restart cafe
curl harbour-1:3000/` }
    },
    {
      id: 'ports-2',
      title: 'Which address should it use?',
      instructions: `<p>The café runs everything on one server. Choose where each program should listen.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['127.0.0.1', '0.0.0.0'],
      items: [
      { text: 'The database, used only by the API on the same machine', bucket: '127.0.0.1', why: 'Nobody outside needs it, so nobody outside can attack it.' },
      { text: 'The API, when Nginx on the same machine passes requests to it', bucket: '127.0.0.1', why: 'Only the proxy has to be reachable.' },
      { text: 'Nginx, which guests reach from the internet', bucket: '0.0.0.0', why: 'This is the front door.' },
      { text: 'SSH, so that Maya can log in from home', bucket: '0.0.0.0', why: 'It must be reachable. The firewall and keys protect it.' }
    ]
    }
  ],
  quiz: [
    { q: 'A web server listens on <code>127.0.0.1:8080</code>. Who can open the page?', options: ['Everybody in the same office', 'Only programs on the same machine', 'Everybody who knows the port', 'Nobody'], answer: 1, explain: 'Localhost never leaves the machine.' },
    { q: 'Which command shows the program behind an open port?', options: ['<code>ls -l</code>', '<code>df -h</code>', '<code>ss -tlnp</code>', '<code>ping</code>'], answer: 2, explain: 'The p stands for process. With <code>sudo</code> you also see the programs of other users.' },
    { q: 'A program fails with "Address already in use". What does it mean?', options: ['The server has no network address', 'Another program already listens on this port', 'The port number is too high', 'The firewall blocks the port'], answer: 1, explain: 'Two programs cannot listen on the same address and port. Find the other one with <code>ss -tlnp</code>.' }
  ],
  project:
  {
    id: 'ports-p',
    title: 'Tidy up the open doors',
    instructions: `<p>A check from outside found three open ports on <code>harbour-1</code>: 80, 3000 and 5432. Guests only need port 80, where Nginx passes <code>/</code> on to the API.</p>
<p>Close the other two for the outside, without breaking anything: the API and the database must still work <b>on</b> the server. Both read their address from their own file in <code>/etc/cafe</code>.</p>`,
    kind: 'ops',
    files: {
    '/etc/cafe/api.env': `HOST=0.0.0.0
`,
    '/etc/cafe/db.env': `HOST=0.0.0.0
`,
    '/etc/systemd/system/cafe.service': `[Unit]
Description=Harbour Cafe API

[Service]
ExecStart=/usr/bin/node /srv/cafe/server.js
EnvironmentFile=/etc/cafe/api.env
User=cafe
`,
    '/etc/systemd/system/db.service': `[Unit]
Description=Orders database

[Service]
ExecStart=/usr/bin/node /srv/db/db.js
EnvironmentFile=/etc/cafe/db.env
User=cafe
`,
    '/etc/nginx/sites-enabled/cafe': `server {
    listen 80;
    server_name _;
    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}
`
  },
    open: ["/etc/cafe/api.env","/etc/cafe/db.env"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/cafe', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '10.0.0.11', users: ['cafe'], dirs: ['/srv/cafe', '/srv/db'], start: ['cafe', 'db'], nginx: true,
  programs: { '/srv/cafe/server.js': { port: 3000, reply: function () { return { status: 200, headers: {}, body: 'menu\n' }; } }, '/srv/db/db.js': { port: 5432, reply: function () { return { status: 200, headers: {}, body: 'orders\n' }; } } } }}; },
    goals: [
    { t: 'Port 3000 is closed for the outside', f: function (w, h) { return (!!h.http('http://harbour-1:3000/').error); } },
    { t: 'Port 5432 is closed for the outside', f: function (w, h) { return (!!h.http('http://harbour-1:5432/').error); } },
    { t: 'Both still work on the server, and guests still get the menu', f: function (w, h) { return (/menu/.test(h.http('http://localhost:3000/').body || '') && /orders/.test(h.http('http://localhost:5432/').body || '') && /menu/.test(h.http('http://harbour-1/').body || '') && !!h.http('http://harbour-1:3000/').error); }, keep: true }
  ],
    hint: '<code>HOST=127.0.0.1</code> in both files, and a restart of both services.',
    solution: { run: `ss -tlnp
sed -i 's/HOST=.*/HOST=127.0.0.1/' api.env db.env
systemctl restart cafe db
ss -tlnp
curl http://harbour-1/` }
  }
});
