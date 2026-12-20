(function () {
  window.LESSONS.push({
    id: 'ip-addresses-and-dns',
    title: 'IP Addresses and DNS',
    summary: 'How devices on the internet are found: IPv4 and IPv6 addresses, private addresses and NAT in your home router, and the Domain Name System that turns names like example.com into addresses, with its chain of servers and caching.',
    sections: [
      {
        heading: 'IP addresses',
        html: `
          <p>Every device on the internet needs an <b>IP address</b> so packets (Lesson 1) can be delivered to it, like a postal address.</p>
          <ul>
            <li><b>IPv4</b>: four numbers from 0 to 255, such as <code>93.184.216.34</code>. That is 32 bits (Chapter 2), about 4.3 billion addresses, which ran out years ago.</li>
            <li><b>IPv6</b>: 128 bits written in hexadecimal, such as <code>2606:2800:220:1:248:1893:25c8:1946</code>. Enough for every grain of sand to have billions. Most phones and many home connections now use both.</li>
          </ul>
          <p>Addresses are handed out in blocks: to regions, then ISPs, then customers. Your device usually gets its address automatically from the router using <b>DHCP</b>, which is why it can change.</p>`
      },
      {
        heading: 'Private addresses and NAT',
        html: `
          <p>Your laptop\'s address at home is probably something like <code>192.168.1.23</code>. That is a <b>private address</b>: the ranges <code>10.x.x.x</code>, <code>172.16–31.x.x</code> and <code>192.168.x.x</code> are reused inside millions of homes and offices and never appear on the public internet.</p>
          <p>Your router has one <b>public address</b> from your ISP and does <b>NAT</b> (network address translation) for everything inside:</p>
          <ol>
            <li>A packet leaves your laptop from <code>192.168.1.23</code>.</li>
            <li>The router swaps in its public address, notes which inside device asked, and sends it on.</li>
            <li>When the reply comes back, it looks up its note and passes the reply to the laptop.</li>
          </ol>
          <p>NAT is why IPv4 has survived so long, and why devices at home cannot be reached from outside unless you set up port forwarding (the same idea as the VM networking in Chapter 13).</p>`
      },
      {
        heading: 'DNS: names to numbers',
        html: `
          <p>People remember names; networks route numbers. The <b>Domain Name System</b> is the internet\'s phone book, translating <code>www.example.com</code> into an IP address. Names are read from right to left:</p>
          <ul>
            <li><code>.com</code> is the <b>top-level domain</b> (others: .org, .uk, .jp, .app).</li>
            <li><code>example</code> is the <b>domain</b> someone registered.</li>
            <li><code>www</code> is a name inside it, chosen by its owner.</li>
          </ul>
          <p>A full lookup asks a chain of servers:</p>
          <ol>
            <li>Your device asks a <b>resolver</b> (usually your ISP\'s, or a public one such as 1.1.1.1 or 8.8.8.8).</li>
            <li>The resolver asks a <b>root server</b>: "who knows about .com?"</li>
            <li>It asks the <b>.com servers</b>: "who knows about example.com?"</li>
            <li>It asks example.com\'s own <b>authoritative server</b>: "what is the address of www.example.com?"</li>
          </ol>`
      },
      {
        heading: 'Caching and when DNS goes wrong',
        html: `
          <p>Doing that whole chain for every page would be slow, so answers are <b>cached</b> at every step (your browser, your OS, your router, the resolver) for as long as the record\'s <b>TTL</b> (time to live) says, from seconds to days. Most lookups are answered from a cache in a millisecond or two.</p>
          <p>Caching explains some everyday puzzles:</p>
          <ul>
            <li>After a site moves to a new server, some people see the old one until their cached answer expires ("DNS propagation").</li>
            <li>"The internet is down" is sometimes only DNS: sites fail to load by name, but a known IP address still works. Switching to a different resolver can fix it.</li>
            <li>Typing a slightly wrong name can lead to a look-alike site (typosquatting, Chapter 16).</li>
          </ul>
          <p>You can ask DNS yourself: <code>nslookup example.com</code> works on Windows, macOS and Linux.</p>`
      }
    ],
    mistakes: [
      'Thinking your laptop\'s 192.168.x.x address is visible to websites; they see the router\'s public address.',
      'Expecting a site move to show up for everyone instantly, ignoring DNS caching.',
      'Believing the internet is down when only DNS has failed.',
      'Reading domain names left to right instead of right to left.'
    ],
    recap: [
      'IP addresses identify devices: IPv4 (32 bits, running out) and IPv6 (128 bits).',
      'Private addresses are reused inside homes; the router\'s NAT shares one public address.',
      'DNS turns names into addresses via resolver → root → TLD → authoritative servers.',
      'Answers are cached for their TTL, which makes lookups fast and changes slow to spread.'
    ],
    exercises: [
      {
        id: 'dns-order',
        kind: 'scenario',
        type: 'order',
        title: 'A DNS lookup with nothing cached',
        instructions: '<p>Put the steps in order for looking up www.example.com from scratch.</p>',
        items: [
          'Your device asks its resolver for www.example.com',
          'The resolver asks a root server who handles .com',
          'The resolver asks a .com server who handles example.com',
          'The resolver asks example.com\'s authoritative server for www',
          'The resolver caches the answer and returns the IP address'
        ],
        hint: 'Read the name from right to left.'
      },
      {
        id: 'dns-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Private or public?',
        instructions: '<p>Is each IPv4 address private (used only inside local networks) or public?</p>',
        buckets: ['Private', 'Public'],
        items: [
          { text: '192.168.0.10', bucket: 'Private', why: '192.168.x.x is private.' },
          { text: '10.4.2.1', bucket: 'Private', why: '10.x.x.x is private.' },
          { text: '8.8.8.8', bucket: 'Public', why: 'A public DNS resolver.' },
          { text: '172.20.1.5', bucket: 'Private', why: '172.16 to 172.31 is private.' },
          { text: '172.40.1.5', bucket: 'Public', why: 'Outside 172.16 to 172.31.' },
          { text: '93.184.216.34', bucket: 'Public', why: 'Not in a private range.' }
        ],
        hint: '10.x, 172.16 to 172.31, and 192.168.x are private.'
      },
      {
        id: 'dns-code',
        title: 'Check an IPv4 address',
        instructions: `<p>Write <code>classify(ip)</code> returning <code>'invalid'</code> unless the text is four whole numbers from 0 to 255 separated by dots (no empty parts, no leading <code>+</code> or spaces), otherwise <code>'private'</code> for 10.x.x.x, 172.16.x.x to 172.31.x.x and 192.168.x.x, <code>'loopback'</code> for 127.x.x.x, and <code>'public'</code> for anything else.</p>`,
        starter: `function classify(ip) {
}

console.log(classify('192.168.1.23'), classify('8.8.8.8'), classify('300.1.1.1'));`,
        solution: `function classify(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return 'invalid';
  const n = [];
  for (const p of parts) {
    if (!/^\\d{1,3}$/.test(p)) return 'invalid';
    const v = Number(p);
    if (v > 255) return 'invalid';
    n.push(v);
  }
  if (n[0] === 10) return 'private';
  if (n[0] === 172 && n[1] >= 16 && n[1] <= 31) return 'private';
  if (n[0] === 192 && n[1] === 168) return 'private';
  if (n[0] === 127) return 'loopback';
  return 'public';
}

console.log(classify('192.168.1.23'), classify('8.8.8.8'), classify('300.1.1.1'));`,
        tests: `
          test('private 192', () => assertEqual(classify('192.168.1.23'), 'private'));
          test('private 172', () => assertEqual(classify('172.31.0.1'), 'private'));
          test('public 172', () => assertEqual(classify('172.32.0.1'), 'public'));
          test('public', () => assertEqual(classify('8.8.8.8'), 'public'));
          test('loopback', () => assertEqual(classify('127.0.0.1'), 'loopback'));
          test('too big', () => assertEqual(classify('300.1.1.1'), 'invalid'));
          test('too few', () => assertEqual(classify('1.2.3'), 'invalid'));
          test('empty part', () => assertEqual(classify('1..2.3'), 'invalid'));
        `,
        hint: 'Split on dots, check each part is 1 to 3 digits and at most 255, then test the ranges.'
      }
    ],
    quiz: [
      { q: 'How many bits are in an IPv4 address?', options: ['8', '32', '64', '128'], answer: 1, explain: 'About 4.3 billion addresses; IPv6 uses 128 bits.' },
      { q: 'What does your home router\'s NAT do?', options: ['Blocks all websites', 'Lets many inside devices share one public address', 'Speeds up Wi-Fi', 'Stores web pages'], answer: 1, explain: 'It rewrites addresses on the way out and back.' },
      { q: 'DNS turns…', options: ['IP addresses into MAC addresses', 'Names like example.com into IP addresses', 'Packets into files', 'HTTP into HTTPS'], answer: 1, explain: 'The internet\'s phone book.' },
      { q: 'In www.example.com, the top-level domain is…', options: ['www', 'example', '.com', 'The whole name'], answer: 2, explain: 'Read right to left.' },
      { q: 'A site moved servers an hour ago. Some people still see the old one. Why?', options: ['Their computers are broken', 'Their DNS answers are still cached until the TTL runs out', 'The site was hacked', 'IPv6'], answer: 1, explain: '"Propagation" is mostly caching.' }
    ],
    project: {
      id: 'dns-project',
      title: 'A caching resolver',
      instructions: `<p>Write <code>makeResolver(zone)</code>, where <code>zone</code> maps names to <code>{ ip, ttl }</code> (ttl in seconds). It returns <code>{ lookup(name, now) }</code>, which returns <code>{ ip, cached }</code>: from its cache if a saved answer is younger than its TTL (<code>cached: true</code>), otherwise from <code>zone</code> (<code>cached: false</code>), saving the answer at time <code>now</code>. Unknown names return <code>{ ip: null, cached: false }</code>. Read the zone at lookup time, so a changed record is seen once the cached copy expires.</p>`,
      starter: `function makeResolver(zone) {
}

const zone = { 'example.com': { ip: '93.184.216.34', ttl: 300 } };
const r = makeResolver(zone);
console.log(r.lookup('example.com', 0), r.lookup('example.com', 100));`,
      solution: `function makeResolver(zone) {
  const cache = {};
  return {
    lookup(name, now) {
      const c = cache[name];
      if (c && now - c.at < c.ttl) return { ip: c.ip, cached: true };
      const rec = zone[name];
      if (!rec) return { ip: null, cached: false };
      cache[name] = { ip: rec.ip, ttl: rec.ttl, at: now };
      return { ip: rec.ip, cached: false };
    }
  };
}

const zone = { 'example.com': { ip: '93.184.216.34', ttl: 300 } };
const r = makeResolver(zone);
console.log(r.lookup('example.com', 0), r.lookup('example.com', 100));`,
      tests: `
        test('first miss', () => { const r = makeResolver({ 'a.com': { ip: '1.1.1.1', ttl: 60 } }); assertEqual(r.lookup('a.com', 0).cached, false); });
        test('then hit', () => { const r = makeResolver({ 'a.com': { ip: '1.1.1.1', ttl: 60 } }); r.lookup('a.com', 0); assertEqual(r.lookup('a.com', 30).cached, true); });
        test('stale answer until ttl', () => { const z = { 'a.com': { ip: '1.1.1.1', ttl: 60 } }; const r = makeResolver(z); r.lookup('a.com', 0); z['a.com'] = { ip: '2.2.2.2', ttl: 60 }; assertEqual(r.lookup('a.com', 59).ip, '1.1.1.1'); });
        test('new answer after ttl', () => { const z = { 'a.com': { ip: '1.1.1.1', ttl: 60 } }; const r = makeResolver(z); r.lookup('a.com', 0); z['a.com'] = { ip: '2.2.2.2', ttl: 60 }; assertEqual(r.lookup('a.com', 60).ip, '2.2.2.2'); });
        test('unknown', () => assertEqual(makeResolver({}).lookup('x.org', 0).ip, null));
      `,
      hint: 'Store each answer with the time you got it; reuse it while now minus that time is under the TTL.'
    }
  });
})();
