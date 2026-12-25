/* Consoles inside the lessons of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('dns-move', {
    text: `<p>The café moves from <code>203.0.113.10</code> to the new server <code>203.0.113.50</code>. <code>dns list</code> shows the zone, <code>dns set NAME TYPE VALUE TTL</code> changes it (this tool is invented, every provider has its own). <code>dig cafe.example</code> asks the resolver near you.</p>
<p>First change the address <b>carelessly</b>, without lowering the TTL, and look with <code>dig</code> how long the old answer stays. The buttons +10 s and +1 min let time pass, or type <code>sleep 300</code>.</p>`,
    boards: [],
    world: function () { return {cwd: '~', server: { name: 'laptop', ip: '192.0.2.5', zone: { 'cafe.example': { A: '203.0.113.10', ttl: 3600, MX: '10 mail.cafe.example' }, 'www.cafe.example': { CNAME: 'cafe.example', ttl: 3600 } }, cached: { 'cafe.example': { A: ['203.0.113.10'], left: 2400 } }, remote: { '203.0.113.10': { open: [80, 443], reply: { status: 200, headers: {}, body: 'old server\n' } }, '203.0.113.50': { open: [80, 443], reply: { status: 200, headers: {}, body: 'new server\n' } } } }}; },
    goals: [
      { t: 'The record points at the new server', f: function (w, h) { return ([].concat(w.srv.zone['cafe.example'].A)[0] === '203.0.113.50'); } },
      { t: 'You saw the old answer although the record was changed', f: function (w, h) { return ((function () { var i = w.log.findIndex(function (l) { return /dns set cafe.example A 203.0.113.50/.test(l.line); }); return i >= 0 && w.log.slice(i).some(function (l) { return /^(dig|curl)/.test(l.line) && /203.0.113.10|old server/.test(l.out); }); })()); } },
      { t: 'The resolver finally gives the new address', f: function (w, h) { return (w.log.some(function (l) { return /^dig/.test(l.line) && /203\.0\.113\.50/.test(l.out); })); } }
    ],
    hint: '<code>dig cafe.example</code> shows the remaining seconds in the second column. <code>dig @ns1.harbour-dns.example cafe.example</code> asks the owner directly.',
    solution: { run: `dns list
dig cafe.example
dns set cafe.example A 203.0.113.50 60
dig cafe.example
dig @ns1.harbour-dns.example +short cafe.example
curl http://cafe.example/
sleep 2400
dig cafe.example
curl http://cafe.example/` }
  });

  OPSUI.lab('nginx-bench', {
    text: `<p>The website works, but <code>/api/menu</code> does not reach the API, which listens on port 3000. Complete the configuration, test it with <code>nginx -t</code>, reload it with <code>nginx -s reload</code>, and try <code>curl http://cafe.example/api/menu</code>.</p>`,
    files: {
      '/etc/nginx/sites-enabled/cafe': `server {
    listen 80;
    server_name cafe.example;

    location / {
        root /srv/web;
    }

    # guests ask for /api/menu, the API only knows /menu
}
`,
      '/srv/web/index.html': `<h1>Harbour Cafe</h1>
`
    },
    open: ["/etc/nginx/sites-enabled/cafe"],
    boards: ["machine"],
    world: function () { return {cwd: '/etc/nginx', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '203.0.113.10', zone: { 'cafe.example': { A: '203.0.113.10' } }, listen: [{ port: 3000, addr: '127.0.0.1', name: 'node', pid: 611, reply: function (q) { return q.path === '/menu' ? { status: 200, headers: { 'content-type': 'application/json' }, body: '[{"name":"bun"},{"name":"tea"}]\n' } : { status: 404, headers: {}, body: 'the API does not know ' + q.path + '\n' }; } }] }}; },
    goals: [
      { t: 'The menu comes through the proxy', f: function (w, h) { return (/bun/.test(h.http('http://cafe.example/api/menu').body || '')); } },
      { t: 'The API learns the visitor\'s address', f: function (w, h) { return (/X-Forwarded-For\s+\$(proxy_add_x_forwarded_for|remote_addr)/i.test(h.file('/etc/nginx/sites-enabled/cafe')) && /bun/.test(h.http('http://cafe.example/api/menu').body || '')); } },
      { t: 'The website still works', f: function (w, h) { return (/Harbour/.test(h.http('http://cafe.example/').body || '') && h.ran(/nginx -t/) && /bun/.test(h.http('http://cafe.example/api/menu').body || '')); } }
    ],
    hint: 'A <code>location /api/ { ... }</code> block with <code>proxy_pass http://127.0.0.1:3000/;</code>. Mind the slash and the semicolons.',
    solution: { files: {
      '/etc/nginx/sites-enabled/cafe': `server {
    listen 80;
    server_name cafe.example;

    location / {
        root /srv/web;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
`
    }, run: `nginx -t
nginx -s reload
curl -i http://cafe.example/api/menu
curl http://cafe.example/` }
  });

  OPSUI.lab('detective', {
    text: `<p>You sit at a laptop. Four services do not work. Find the reason for each and write it into <code>answers.txt</code>, using one of the words <code>dns</code>, <code>refused</code>, <code>firewall</code>, <code>certificate</code>, <code>program</code>:</p>
<ul><li><code>http://menu.cafe.example/</code></li><li><code>http://till.cafe.example:8080/</code></li><li><code>http://stock.cafe.example/</code></li><li><code>https://shop.cafe.example/</code></li></ul>`,
    files: {
      'answers.txt': `menu:
till:
stock:
shop:
`
    },
    boards: [],
    world: function () { return {cwd: '~', server: { name: 'laptop', ip: '192.0.2.5', zone: { 'till.cafe.example': { A: '203.0.113.21' }, 'stock.cafe.example': { A: '203.0.113.22' }, 'shop.cafe.example': { A: '203.0.113.23' } }, certs: { 'shop.cafe.example': { cn: 'shop.cafe.example', from: -100, to: -10 } },
  remote: { '203.0.113.21': { open: [22], drop: [] }, '203.0.113.22': { open: [22], drop: [80] }, '203.0.113.23': { open: [443], reply: function (q, w) { return q.tls && !q.insecure ? { error: 'SSL certificate problem: certificate has expired', code: 60 } : { status: 200, headers: {}, body: 'shop\n' }; } } } }}; },
    goals: [
      { t: 'menu', f: function (w, h) { return (/^menu:\s*dns\b/m.test(h.file('answers.txt'))); } },
      { t: 'till', f: function (w, h) { return (/^till:\s*refused\b/m.test(h.file('answers.txt'))); } },
      { t: 'stock', f: function (w, h) { return (/^stock:\s*firewall\b/m.test(h.file('answers.txt'))); } },
      { t: 'shop', f: function (w, h) { return (/^shop:\s*certificate\b/m.test(h.file('answers.txt'))); } }
    ],
    hint: '<code>curl</code> alone tells you a lot. For the slow one, count how long you wait.',
    solution: { files: {
      'answers.txt': `menu: dns
till: refused
stock: firewall
shop: certificate
`
    }, run: `curl http://menu.cafe.example/
curl http://till.cafe.example:8080/
curl http://stock.cafe.example/
curl https://shop.cafe.example/` }
  });
})();
