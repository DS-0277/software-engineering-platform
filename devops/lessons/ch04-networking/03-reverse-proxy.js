window.LESSONS.push({
  id: 'reverse-proxy',
  title: 'Reverse proxies',
  summary: 'Nginx as the front door: routing, headers, load balancing, and what 502 and 504 mean.',
  sections: [
    {
      heading: 'One front door',
      html: `
<p>Guests should not know that the café consists of several programs. So one server stands in front and passes every request to the right place. This is a <b>reverse proxy</b>. Nginx is the classic one. In Kubernetes the same job is done by a gateway.</p>
<p>The front door is also the right place for things every program needs: TLS certificates, limits, compression, one common log.</p>
`,
      examples: [
        { caption: '/etc/nginx/sites-enabled/cafe', noRun: true, lang: 'nginx', code: `upstream api {
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
}

server {
    listen 80;
    server_name cafe.example;

    location / {
        root /srv/web;
    }

    location /api/ {
        proxy_pass http://api/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 10s;
    }
}` }
      ]
    },
    {
      heading: 'Reading the example',
      html: `
<ul><li><code>server_name</code> picks the block that fits the <b>Host</b> header, so one Nginx can serve many websites.</li><li>The <b>longest</b> matching <code>location</code> wins: <code>/api/menu</code> goes to the API, everything else is a file.</li><li><code>upstream</code> names a group of servers. Nginx takes turns between them, and skips one that does not answer.</li><li>The slash at the end of <code>proxy_pass http://api/</code> matters. With it, <code>/api/menu</code> arrives as <code>/menu</code>. Without it, as <code>/api/menu</code>.</li><li>Behind a proxy, every visitor seems to have the proxy's address. <code>X-Forwarded-For</code> passes the real one on.</li></ul>
`
    },
    {
      heading: 'What the proxy\'s errors mean',
      html: `
<p>Codes that start with 5 come from the server side. From a proxy they tell you exactly where to look:</p>
<div class="tbl"><table><tr><th>Code</th><th>The proxy says</th><th>Look at</th></tr><tr><td>502 Bad Gateway</td><td>"Nobody is there, or the answer was nonsense"</td><td>Is the program running? Right port?</td></tr><tr><td>503 Service Unavailable</td><td>"I am not allowed to pass more on"</td><td>Limits, or no healthy server left</td></tr><tr><td>504 Gateway Timeout</td><td>"It is there, but it took too long"</td><td>Slow program, slow database</td></tr></table></div>
<p>So 502 means <b>down or wrong address</b>, 504 means <b>too slow</b>. Restarting Nginx helps with neither.</p>
`
    },
    {
      heading: 'Reload, never restart',
      html: `
<p><code>nginx -t</code> checks the files. <code>nginx -s reload</code> (or <code>systemctl reload nginx</code>) then changes over without dropping a single request: new processes take new requests, the old ones finish theirs. If the check fails, the old configuration simply stays.</p>
`,
      tip: 'Make it one line, so that you never forget the check: <code>nginx -t &amp;&amp; systemctl reload nginx</code>.'
    }
  ],
  exercises: [
    {
      id: 'reverse-proxy-1',
      title: '502 after the update',
      instructions: `<p>Since the last update, guests see <b>502 Bad Gateway</b> on <code>http://cafe.example/api/menu</code>. Use the log and the open ports to find the reason. Repair the configuration, not the API.</p>`,
      kind: 'ops',
      files: {
      '/etc/nginx/sites-enabled/cafe': `upstream api {
    server 127.0.0.1:3000;
}

server {
    listen 80;
    server_name cafe.example;

    location /api/ {
        proxy_pass http://api/;
        proxy_set_header Host $host;
    }
}
`
    },
      open: ["/etc/nginx/sites-enabled/cafe"],
      boards: ["machine"],
      world: function () { return {cwd: '/etc/nginx', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '203.0.113.10', zone: { 'cafe.example': { A: '203.0.113.10' } }, listen: [{ port: 3100, addr: '127.0.0.1', name: 'node', pid: 733, reply: { status: 200, headers: {}, body: '[{"name":"bun"}]\n' } }] }}; },
      goals: [
      { t: 'You saw the 502', f: function (w, h) { return (w.log.some(function (l) { return /502/.test(l.out); })); } },
      { t: 'Guests get the menu again', f: function (w, h) { return (/bun/.test(h.http('http://cafe.example/api/menu').body || '')); } }
    ],
      hint: '<code>journalctl -u nginx -n 5</code> says which address refused the connection, <code>ss -tlnp</code> shows where the API really listens.',
      solution: { run: `curl -i http://cafe.example/api/menu
journalctl -u nginx -n 5
ss -tlnp
sed -i 's/127.0.0.1:3000/127.0.0.1:3100/' sites-enabled/cafe
nginx -t && nginx -s reload
curl http://cafe.example/api/menu` }
    },
    {
      id: 'reverse-proxy-2',
      title: 'Which code will the guest see?',
      instructions: `<p>Nginx passes requests to an API. Choose the code for each case.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['502', '504', '404', '200'],
      items: [
      { text: 'The API has crashed', bucket: '502', why: 'Nobody listens on the port.' },
      { text: 'proxy_pass names the wrong port', bucket: '502', why: 'The connection is refused.' },
      { text: 'The API waits 60 seconds for a locked database table', bucket: '504', why: 'It is there, but the proxy\'s patience ends first.' },
      { text: 'A report takes three minutes to build', bucket: '504', why: 'Too slow for one request. Work like this belongs in a background job.' },
      { text: 'Nobody has a page called /api/meun', bucket: '404', why: 'A typing mistake in the address. Everything works.' },
      { text: 'One of two APIs is down, the other one answers', bucket: '200', why: 'Nginx tries the next server in the group.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a reverse proxy do?', options: ['It hides users from websites', 'It stands in front of your servers and passes each request to the right one', 'It stores passwords', 'It translates names into addresses'], answer: 1, explain: 'The opposite, a forward proxy, stands in front of users.' },
    { q: 'Guests see 504. Where do you look first?', options: ['Whether Nginx is running', 'Whether DNS points at the right server', 'Why the program behind the proxy is slow', 'Whether the certificate has expired'], answer: 2, explain: 'The proxy reached the program and gave up waiting.' },
    { q: 'Why <code>nginx -s reload</code> instead of a restart?', options: ['It is shorter to type', 'No request is lost, and a broken configuration is refused', 'A restart deletes the log', 'A reload also updates Nginx'], answer: 1, explain: 'New processes start with the new settings while the old ones finish their work.' }
  ],
  project:
  {
    id: 'reverse-proxy-p',
    title: 'Two copies behind one door',
    instructions: `<p>Two copies of the API run on ports 3000 and 3001. The second one is new. Set up Nginx in <code>/etc/nginx/sites-enabled/cafe</code> so that</p>
<ol><li><code>/api/</code> is shared between both copies through an <code>upstream</code> group,</li><li>when one copy dies, guests notice nothing,</li><li>everything else is served from <code>/srv/web</code>,</li><li>every answer carries the header <code>X-Served-By: harbour</code>.</li></ol>
<p>Test it: <code>systemctl stop api-1</code>, then ask again.</p>`,
    kind: 'ops',
    files: {
    '/etc/nginx/sites-enabled/cafe': `server {
    listen 80;
    server_name cafe.example;
}
`,
    '/etc/systemd/system/api-1.service': `[Service]
ExecStart=/usr/bin/node /srv/a.js
`,
    '/etc/systemd/system/api-2.service': `[Service]
ExecStart=/usr/bin/node /srv/b.js
`,
    '/srv/web/index.html': `<h1>Harbour Cafe</h1>
`
  },
    open: ["/etc/nginx/sites-enabled/cafe"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/nginx', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '203.0.113.10', dirs: ['/srv/a', '/srv/b'], zone: { 'cafe.example': { A: '203.0.113.10' } }, start: ['api-1', 'api-2'], programs: { '/srv/a.js': { port: 3000, addr: '127.0.0.1', reply: function () { return { status: 200, headers: {}, body: 'copy 1\n' }; } }, '/srv/b.js': { port: 3001, addr: '127.0.0.1', reply: function () { return { status: 200, headers: {}, body: 'copy 2\n' }; } } } }}; },
    goals: [
    { t: 'Both copies take part', f: function (w, h) { return (/copy 1/.test([1, 2, 3, 4].map(function () { return h.http('http://cafe.example/api/menu').body; }).join('')) && /copy 2/.test([1, 2, 3, 4].map(function () { return h.http('http://cafe.example/api/menu').body; }).join(''))); } },
    { t: 'The website and the header are there', f: function (w, h) { return (/Harbour/.test(h.http('http://cafe.example/').body || '') && /harbour/.test((h.http('http://cafe.example/').headers || {})['x-served-by'] || '')); } },
    { t: 'With one copy stopped, every request still works', f: function (w, h) { return ([h.unit('api-1').state, h.unit('api-2').state].filter(function (s) { return s === 'active'; }).length === 1 && [1, 2, 3, 4].every(function () { return h.http('http://cafe.example/api/menu').status === 200; })); } }
  ],
    hint: '<code>upstream api { server 127.0.0.1:3000; server 127.0.0.1:3001; }</code>, and <code>add_header X-Served-By harbour;</code> in the server block.',
    solution: { files: {
    '/etc/nginx/sites-enabled/cafe': `upstream api {
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
}

server {
    listen 80;
    server_name cafe.example;
    add_header X-Served-By harbour;

    location / {
        root /srv/web;
    }

    location /api/ {
        proxy_pass http://api/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
`
  }, run: `nginx -t && nginx -s reload
curl http://cafe.example/api/menu
curl http://cafe.example/api/menu
systemctl stop api-1
curl http://cafe.example/api/menu
curl -i http://cafe.example/` }
  }
});
