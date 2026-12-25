window.LESSONS.push({
  id: 'tls',
  title: 'TLS certificates',
  summary: 'What a certificate proves, how the chain works, and how renewal runs without you.',
  sections: [
    {
      heading: 'Two promises',
      html: `
<p>The lock in the browser makes two promises. The line is <b>encrypted</b>, so nobody on the way can read or change it. And you are talking to the <b>right server</b>, because it showed a certificate.</p>
<p>A <b>certificate</b> is a passport for a name. It says "the holder of this key is cafe.example", has a date of expiry, and carries the signature of an office that the browser trusts, a <b>certificate authority</b> (CA).</p>
`
    },
    {
      heading: 'The chain',
      html: `
<p>Browsers trust only a small number of <b>root</b> certificates. A root signs an <b>intermediate</b> certificate, and that one signs yours. The server must send its own certificate <b>and</b> the intermediate, or some clients cannot connect the two ends. With Let's Encrypt this pair is the file <code>fullchain.pem</code>.</p>
<p>A typical riddle: "It works in my browser, but <code>curl</code> and the till complain." The browser had seen the intermediate somewhere else and filled the gap. The repair is on the server: use the full chain.</p>
`
    },
    {
      heading: 'Renewal is a job for machines',
      html: `
<p>Certificates live for a short time, and the time is getting shorter. Let's Encrypt gives 90 days and also offers much shorter ones. By rule of the browser makers, the maximum for all public certificates is falling step by step to 47 days in 2029. Nobody can do that by hand.</p>
<p>The protocol <b>ACME</b> automates it: a small program on your server, such as <b>certbot</b>, asks for a certificate, proves that the name is yours by answering a riddle on port 80 (or with a DNS record), and stores it. It runs twice a day and renews when a third of the lifetime is left.</p>
`
    },
    {
      heading: 'Three classic mistakes',
      html: `
<div class="tbl"><table><tr><th>Symptom</th><th>Reason</th></tr><tr><td>Renewal has worked for a year, then stops</td><td>Port 80 was closed. The riddle can no longer be answered</td></tr><tr><td>The new certificate is on the disk, but visitors get the old one</td><td>Nginx was never told to reload. Use a <b>deploy hook</b></td></tr><tr><td>Everything is automated, and it expired anyway</td><td>Nobody watched. Let something outside check the date</td></tr></table></div>
`,
      tip: 'Watch the expiry date from outside, as a visitor sees it, and warn at 21 days. Then a broken renewal is a ticket, not an outage.'
    }
  ],
  exercises: [
    {
      id: 'tls-1',
      title: 'Expired!',
      instructions: `<p>It is Monday morning, and browsers warn every guest: the certificate of <code>cafe.example</code> has expired.</p>
<ol><li>Look at the dates of the certificate the server shows.</li><li>Find out why the renewal failed, and repair that.</li><li>Renew, and make sure that Nginx really uses the new certificate.</li></ol>`,
      kind: 'ops',
      files: {
      '/etc/nginx/sites-enabled/cafe': `server {
    listen 80;
    server_name cafe.example;
    return 301 https://cafe.example$request_uri;
}

server {
    listen 443 ssl;
    server_name cafe.example;
    ssl_certificate     /etc/letsencrypt/live/cafe.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/cafe.example/privkey.pem;
    root /srv/web;
}
`,
      '/etc/letsencrypt/live/cafe.example/fullchain.pem': `name: cafe.example
`,
      '/etc/letsencrypt/live/cafe.example/privkey.pem': `(the private key)
`,
      '/srv/web/index.html': `<h1>Harbour Cafe</h1>
`
    },
      open: ["/etc/nginx/sites-enabled/cafe"],
      boards: ["machine"],
      world: function () { return {cwd: '/etc/nginx', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '203.0.113.10', zone: { 'cafe.example': { A: '203.0.113.10' } }, certs: { 'cafe.example': { cn: 'cafe.example', from: -91, to: -1 } }, fw: { on: true, rules: [['allow', 22], ['allow', 443]] } }}; },
      goals: [
      { t: 'You looked at the certificate\'s dates', f: function (w, h) { return (h.ran(/openssl|certbot certificates|curl.*https/) || h.tried(/openssl|certbot certificates|curl.*https/)); } },
      { t: 'The reason of the failed renewal is repaired', f: function (w, h) { return (!h.http('http://cafe.example/').error); } },
      { t: 'Guests can open https://cafe.example again', f: function (w, h) { return (/Harbour/.test(h.http('https://cafe.example/').body || '')); } }
    ],
      hint: '<code>certbot renew</code> tells you what stopped it. <code>ufw status</code> shows the open ports. After the renewal, Nginx must reload.',
      solution: { run: `curl https://cafe.example/
openssl s_client -connect cafe.example:443 </dev/null | openssl x509 -noout -dates
certbot renew
ufw status
ufw allow 80/tcp
certbot renew --deploy-hook "systemctl reload nginx"
curl https://cafe.example/` }
    },
    {
      id: 'tls-2',
      title: 'Works here, fails there',
      instructions: `<p>Browsers open the shop without any warning. The payment provider's server and <code>curl</code> say: "unable to get local issuer certificate". What is wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The server sends only its own certificate, without the intermediate one', why: 'Browsers fill the gap by themselves, simple clients do not. Use <code>fullchain.pem</code>.' },
      { text: 'The private key is too short', why: 'That would be a different message, and all clients would refuse.' },
      { text: 'The certificate has expired', why: 'Then browsers would warn too, very loudly.' },
      { text: 'The provider must install our certificate', why: 'Nobody should have to do that for a public website.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a CA confirm with its signature?', options: ['That the website is honest', 'That the holder of the key controls this name', 'That the server is fast', 'That the page has no bugs'], answer: 1, explain: 'A swindler can have a valid certificate for a swindler\'s domain.' },
    { q: 'certbot renewed the certificate, but visitors still see the old date. Why?', options: ['The CA needs a day', 'Nginx still has the old file in memory, it needs a reload', 'DNS is still cached', 'Visitors must clear their cookies'], answer: 1, explain: 'A deploy hook reloads Nginx after every renewal.' },
    { q: 'Why are short lifetimes a good thing?', options: ['They cost less', 'A stolen key becomes useless sooner, and everyone is forced to automate', 'They make websites faster', 'They need no private key'], answer: 1, explain: 'Renewal every few weeks only works when a machine does it.' }
  ],
  project:
  {
    id: 'tls-p',
    title: 'HTTPS for the kitchen',
    instructions: `<p>The page <code>kitchen.cafe.example</code> still runs without encryption. The name points at this server already.</p>
<ol><li>Get a certificate for it with <code>certbot certonly -d kitchen.cafe.example</code>.</li><li>Add a server block for port 443 that uses it and serves <code>/srv/kitchen</code>.</li><li>Send visitors of port 80 to https with a 301 redirect.</li><li>Prove that the next renewal will work: <code>certbot renew --dry-run</code>.</li></ol>`,
    kind: 'ops',
    files: {
    '/etc/nginx/sites-enabled/kitchen': `server {
    listen 80;
    server_name kitchen.cafe.example;
    root /srv/kitchen;
}
`,
    '/srv/kitchen/index.html': `<h1>Kitchen</h1>
`
  },
    open: ["/etc/nginx/sites-enabled/kitchen"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/nginx', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '203.0.113.10', zone: { 'kitchen.cafe.example': { A: '203.0.113.10' } }, certs: {}, fw: { on: true, rules: [['allow', 22], ['allow', 80], ['allow', 443]] } }}; },
    goals: [
    { t: 'The page opens over https', f: function (w, h) { return (/Kitchen/.test(h.http('https://kitchen.cafe.example/').body || '')); } },
    { t: 'Port 80 sends visitors to https', f: function (w, h) { return ((function () { var r = h.http('http://kitchen.cafe.example/'); return r.status === 301 && /^https:\/\/kitchen/.test((r.headers || {}).location || ''); })()); } },
    { t: 'The simulated renewal succeeds', f: function (w, h) { return (h.ran(/certbot renew.*--dry-run/)); } }
  ],
    hint: 'The files are in <code>/etc/letsencrypt/live/kitchen.cafe.example/</code>. The redirect: <code>return 301 https://$host$request_uri;</code>.',
    solution: { files: {
    '/etc/nginx/sites-enabled/kitchen': `server {
    listen 80;
    server_name kitchen.cafe.example;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name kitchen.cafe.example;
    ssl_certificate     /etc/letsencrypt/live/kitchen.cafe.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/kitchen.cafe.example/privkey.pem;
    root /srv/kitchen;
}
`
  }, run: `certbot certonly -d kitchen.cafe.example
nginx -t && nginx -s reload
curl -i http://kitchen.cafe.example/
curl https://kitchen.cafe.example/
certbot renew --dry-run` }
  }
});
