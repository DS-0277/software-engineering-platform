window.LESSONS.push({
  id: 'dns',
  title: 'DNS in practice',
  summary: 'Records, time to live, and why old answers linger after a change.',
  sections: [
    {
      heading: 'The phone book of the internet',
      html: `
<p>People remember names, machines need addresses. <b>DNS</b> translates <code>cafe.example</code> into <code>203.0.113.10</code>. Your computer does not ask the owner of the name directly. It asks a <b>resolver</b> (from your provider or company), the resolver asks around, and then it <b>remembers</b> the answer for a while.</p>
<div class="tbl"><table><tr><th>Record</th><th>Says</th></tr><tr><td><code>A</code></td><td>This name has this IPv4 address</td></tr><tr><td><code>AAAA</code></td><td>The same for IPv6</td></tr><tr><td><code>CNAME</code></td><td>This name is another name for that one</td></tr><tr><td><code>MX</code></td><td>Mail for this name goes there</td></tr><tr><td><code>TXT</code></td><td>Free text, often a proof that the domain is yours</td></tr></table></div>
`
    },
    {
      heading: 'TTL: how long an answer lives',
      html: `
<p>Every record carries a <b>TTL</b> (time to live) in seconds. A resolver may repeat an answer that long without asking again. With a TTL of 3600, a change can take up to an hour to reach everybody.</p>
<p>You cannot call an old answer back. So prepare a move <b>in advance</b>:</p>
<ol><li>Lower the TTL to 60 a day before the move.</li><li>Wait until the old, long TTL has run out everywhere.</li><li>Change the address. Now everybody follows within a minute.</li><li>Keep the old server running until nobody visits it any more, then raise the TTL again.</li></ol>
`
    },
    {
      heading: 'Reading dig',
      html: `
<p>The important part is the <b>ANSWER SECTION</b>: name, seconds left, type, value. Ask twice, and the seconds count down: you are seeing a remembered answer.</p>
<p><code>dig @server name</code> asks one particular server. If the owner's server gives the new address and your resolver the old one, the change is right, and you only have to wait.</p>
<p>Remember that programs also remember: browsers, operating systems, and some Java programs keep names for far too long.</p>
`,
      tip: 'In an outage, somebody will say "it is always DNS". Check it in ten seconds with <code>dig +short name</code>, then stop guessing.'
    }
  ],
  exercises: [
    {
      id: 'dns-1',
      title: 'A move without a gap',
      instructions: `<p>Do it properly this time. Move <code>shop.example</code> from <code>203.0.113.10</code> to <code>203.0.113.50</code> so that visitors follow within <b>a minute</b>:</p>
<ol><li>Lower the TTL to 60, with the old address.</li><li>Wait until the old answer has run out.</li><li>Change the address.</li></ol>`,
      kind: 'ops',
      boards: [],
      world: function () { return {cwd: '~', server: { name: 'laptop', ip: '192.0.2.5', zone: { 'shop.example': { A: '203.0.113.10', ttl: 1800 } }, cached: { 'shop.example': { A: ['203.0.113.10'], left: 1800 } }, remote: { '203.0.113.10': { open: [80], reply: { status: 200, headers: {}, body: 'old\n' } }, '203.0.113.50': { open: [80], reply: { status: 200, headers: {}, body: 'new\n' } } } }}; },
      goals: [
      { t: 'The TTL was lowered first, with the old address', f: function (w, h) { return (w.log.some(function (l) { return /dns set shop.example A 203.0.113.10 60\b/.test(l.line) && !l.code; })); } },
      { t: 'A minute after the change, visitors reach the new server', f: function (w, h) { return ((function () { var c = (w.srv.cached['shop.example'] || {}); return [].concat(w.srv.zone['shop.example'].A)[0] === '203.0.113.50' && (!c.A || c.left - w.now <= 60 || c.A[0] === '203.0.113.50'); })() && w.log.some(function (l) { return /dns set shop.example A 203.0.113.50/.test(l.line); })); } },
      { t: 'You checked it with dig or curl', f: function (w, h) { return (w.log.some(function (l) { return /^(dig|curl)/.test(l.line) && /203\.0\.113\.50|new/.test(l.out); })); } }
    ],
      hint: 'The old answer lives at most 1800 seconds: <code>sleep 1800</code>.',
      solution: { run: `dig shop.example
dns set shop.example A 203.0.113.10 60
sleep 1800
dig shop.example
dns set shop.example A 203.0.113.50 60
sleep 60
dig +short shop.example
curl http://shop.example/` }
    }
  ],
  quiz: [
    { q: 'You changed an A record ten minutes ago. Some users see the new server, others the old one. Why?', options: ['The change was saved only halfway', 'Resolvers keep the old answer until its TTL has run out', 'The users have the wrong password', 'DNS distributes visitors evenly'], answer: 1, explain: 'It will end by itself. Next time, lower the TTL first.' },
    { q: 'Which record says "this name is another name for that one"?', options: ['A', 'MX', 'CNAME', 'TXT'], answer: 2, explain: 'The resolver then looks up the other name.' },
    { q: 'When should you lower the TTL?', options: ['At the moment of the move', 'Well before the move, at least one old TTL earlier', 'After the move', 'Never'], answer: 1, explain: 'Whoever got an answer with the old, long TTL keeps it that long.' }
  ],
  project:
  {
    id: 'dns-p',
    title: 'A new name for the kitchen',
    instructions: `<p>The kitchen gets its own page. Set up the names in the zone <code>cafe.example</code>:</p>
<ol><li><code>kitchen.cafe.example</code> points at the address <code>203.0.113.60</code>.</li><li><code>orders.cafe.example</code> is <b>another name</b> for <code>kitchen.cafe.example</code>.</li><li>Both have a TTL of 300.</li><li>The old name <code>backoffice.cafe.example</code> is no longer needed. Delete it.</li></ol>
<p>Check with <code>dig</code> that <code>orders.cafe.example</code> leads to the right address.</p>`,
    kind: 'ops',
    boards: [],
    world: function () { return {cwd: '~', server: { name: 'laptop', ip: '192.0.2.5', zone: { 'cafe.example': { A: '203.0.113.10', ttl: 300 }, 'backoffice.cafe.example': { A: '203.0.113.9', ttl: 300 } }, remote: {} }}; },
    goals: [
    { t: 'kitchen has the address', f: function (w, h) { return ([].concat((w.srv.zone['kitchen.cafe.example'] || {}).A)[0] === '203.0.113.60' && w.srv.zone['kitchen.cafe.example'].ttl === 300); } },
    { t: 'orders is an alias', f: function (w, h) { return ([].concat((w.srv.zone['orders.cafe.example'] || {}).CNAME)[0] === 'kitchen.cafe.example' && w.srv.zone['orders.cafe.example'].ttl === 300); } },
    { t: 'The old name is gone', f: function (w, h) { return (!w.srv.zone['backoffice.cafe.example']); } },
    { t: 'You checked orders with dig', f: function (w, h) { return (w.log.some(function (l) { return /dig.*orders/.test(l.line) && /203\.0\.113\.60/.test(l.out); })); } }
  ],
    hint: '<code>dns set orders.cafe.example CNAME kitchen.cafe.example 300</code>.',
    solution: { run: `dns set kitchen.cafe.example A 203.0.113.60 300
dns set orders.cafe.example CNAME kitchen.cafe.example 300
dns delete backoffice.cafe.example A
dns list
dig orders.cafe.example` }
  }
});
