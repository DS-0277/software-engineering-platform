window.LESSONS.push({
  id: 'firewalls',
  title: 'Firewalls, and "it can\'t connect"',
  summary: 'Refused or timed out, and a method that checks one layer at a time.',
  sections: [
    {
      heading: 'What a firewall does',
      html: `
<p>A <b>firewall</b> is a list of rules about who may knock on which door. On a server it might be <code>ufw</code> or <code>nftables</code>, in the cloud it is called a security group. The good rule is short: <b>close everything, then open what is needed</b>.</p>
`,
      examples: [
        { caption: 'A sensible start on an Ubuntu server', noRun: true, lang: 'console', code: `ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80,443/tcp
ufw enable` }
      ]
    },
    {
      heading: 'The most useful difference in networking',
      html: `
<p>When a connection fails, the <b>way</b> it fails tells you where to look:</p>
<div class="tbl"><table><tr><th>You see</th><th>What happened</th><th>Look at</th></tr><tr><td><b>Connection refused</b>, at once</td><td>The machine answered: nobody is listening on this port</td><td>The program, its port, its address</td></tr><tr><td><b>Connection timed out</b>, after a long wait</td><td>Nobody answered at all</td><td>Firewall, wrong address, machine down</td></tr><tr><td><b>Could not resolve host</b></td><td>The name has no address</td><td>DNS, a typing mistake</td></tr><tr><td><b>Certificate problem</b></td><td>The connection works, the passport does not</td><td>TLS</td></tr><tr><td><b>404, 500, 502</b></td><td>The network is fine</td><td>The program or the proxy</td></tr></table></div>
<p>Refused is good news. It proves that you reached the right machine.</p>
`
    },
    {
      heading: 'One layer at a time',
      html: `
<p>Work from the bottom to the top, and stop at the first layer that fails. Do not skip any:</p>
<ol><li><b>Name:</b> <code>dig +short cafe.example</code>. Is it the address you expect?</li><li><b>Path and door:</b> <code>nc -zv cafe.example 443</code>. Open, refused or timed out?</li><li><b>Encryption:</b> <code>openssl s_client -connect cafe.example:443</code>. A valid certificate?</li><li><b>Program:</b> <code>curl -v https://cafe.example/healthz</code>. Which status code?</li></ol>
<p>And always ask: <b>from where</b> did I test? A test on the server itself says nothing about the way there.</p>
`,
      tip: 'Write down each layer you have checked. In a long night, people test the same thing three times and skip the fourth.'
    }
  ],
  exercises: [
    {
      id: 'firewalls-1',
      title: 'Closed too much',
      instructions: `<p>Somebody switched on the firewall of the café's server. Since then the website is dead. SSH still works, luckily.</p>
<p>Open exactly what guests need: ports 80 and 443. The database on port 5432 must stay closed.</p>`,
      kind: 'ops',
      boards: ["machine"],
      world: function () { return {cwd: '~', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '203.0.113.10', zone: { 'cafe.example': { A: '203.0.113.10' } }, fw: { on: true, rules: [['allow', 22]] }, listen: [{ port: 80, addr: '0.0.0.0', name: 'nginx', pid: 700, reply: { status: 200, headers: {}, body: 'website\n' } }, { port: 443, addr: '0.0.0.0', name: 'nginx', pid: 700, reply: { status: 200, headers: {}, body: 'website\n' } }, { port: 5432, addr: '0.0.0.0', name: 'postgres', pid: 650 }] }}; },
      goals: [
      { t: 'Port 80 is open', f: function (w, h) { return (!h.http('http://cafe.example/').error); } },
      { t: 'Port 443 is open', f: function (w, h) { return (w.srv.fw.rules.some(function (r) { return r[0] === 'allow' && String(r[1]) === '443'; })); } },
      { t: 'The database and the firewall stay as they are', f: function (w, h) { return (w.srv.fw.on && !!h.http('http://cafe.example:5432/').error && !h.http('http://cafe.example/').error); }, keep: true }
    ],
      hint: '<code>ufw status</code> first. <code>ufw allow 80/tcp</code> opens one port. Do not switch the firewall off.',
      solution: { run: `curl http://cafe.example/
ss -tlnp
ufw status
ufw allow 80/tcp
ufw allow 443/tcp
curl http://cafe.example/
nc -zv cafe.example 5432` }
    }
  ],
  quiz: [
    { q: '<code>curl</code> fails at once with "Connection refused". What do you know?', options: ['The name does not exist', 'A firewall silently drops the packets', 'The machine is reachable, but no program listens on this port', 'The certificate has expired'], answer: 2, explain: 'A quick "no" is an answer. Silence is not.' },
    { q: '<code>curl</code> hangs for a long time and then says "timed out". What is most likely?', options: ['The program crashed', 'A firewall drops the packets, or the address is wrong', 'The page does not exist', 'The password is wrong'], answer: 1, explain: 'Nobody said anything, not even no.' },
    { q: 'In which order do you check?', options: ['Program, encryption, door, name', 'Name, door, encryption, program', 'In any order, as long as you are quick', 'First restart, then look'], answer: 1, explain: 'From the bottom up. The first layer that fails is your problem.' }
  ],
  project:
  {
    id: 'firewalls-p',
    title: 'The whole way to the menu',
    instructions: `<p><code>https://menu.cafe.example/</code> does not work, and there is more than one reason. Go through the layers, repair each one, and end with a working page. You are root on the server <code>harbour-1</code>, whose address is <code>203.0.113.10</code>.</p>`,
    kind: 'ops',
    files: {
    '/etc/nginx/sites-enabled/menu': `server {
    listen 443 ssl;
    server_name menu.cafe.example;
    ssl_certificate     /etc/letsencrypt/live/menu.cafe.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/menu.cafe.example/privkey.pem;
    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}
`,
    '/etc/letsencrypt/live/menu.cafe.example/fullchain.pem': `name: menu.cafe.example
`,
    '/etc/letsencrypt/live/menu.cafe.example/privkey.pem': `(the private key)
`,
    '/etc/systemd/system/api.service': `[Unit]
Description=Menu API

[Service]
ExecStart=/usr/bin/node /srv/api/server.js

[Install]
WantedBy=multi-user.target
`
  },
    open: ["/etc/nginx/sites-enabled/menu"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/nginx', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '203.0.113.10', zone: { 'menu.cafe.example': { A: '203.0.113.99', ttl: 60 } }, certs: { 'menu.cafe.example': { cn: 'menu.cafe.example', from: -10, to: 80 } }, fw: { on: true, rules: [['allow', 22], ['allow', 80]] }, dirs: ['/srv/api'], start: [], programs: { '/srv/api/server.js': { port: 3000, addr: '127.0.0.1', reply: { status: 200, headers: {}, body: 'bun, tea, soup\n' } } } }}; },
    goals: [
    { t: 'The name leads to this server', f: function (w, h) { return ([].concat(w.srv.zone['menu.cafe.example'].A)[0] === '203.0.113.10'); } },
    { t: 'The door is open', f: function (w, h) { return (w.srv.fw.on && w.srv.fw.rules.some(function (r) { return r[0] === 'allow' && String(r[1]) === '443'; })); } },
    { t: 'The page shows the menu', f: function (w, h) { return (/bun/.test(h.http('https://menu.cafe.example/').body || '')); } }
  ],
    hint: 'Three layers are broken: the name (<code>dns set</code>), the firewall (<code>ufw allow</code>), and the program behind the proxy (<code>systemctl</code>).',
    solution: { run: `dig +short menu.cafe.example
dns set menu.cafe.example A 203.0.113.10 60
sleep 60
nc -zv menu.cafe.example 443
ufw allow 443/tcp
curl -i https://menu.cafe.example/
systemctl status api
systemctl enable --now api
curl https://menu.cafe.example/` }
  }
});
