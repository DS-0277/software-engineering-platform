window.LESSONS.push({
  id: 'ddos',
  title: 'Floods and DDoS',
  summary: 'When thousands of computers knock at once: amplification, SYN floods, and who can stop them.',
  sections: [
    {
      heading: 'Too much of everything',
      html: `
<p>In a <b>denial-of-service</b> attack (DoS), nobody breaks in. Somebody only makes sure that nobody else gets through. If the packets come from many computers at once, it is a <b>distributed</b> one (DDoS). They usually come from a <b>botnet</b>: hacked cameras, routers, TV boxes and rented servers. The largest attacks reach tens of terabits per second.</p>
<div class="tbl"><table><tr><th>Kind</th><th>What runs out</th><th>Example</th></tr><tr><td>Volume</td><td>The line</td><td>UDP flood, DNS amplification</td></tr><tr><td>Protocol</td><td>The tables of servers and firewalls</td><td>SYN flood</td></tr><tr><td>Application</td><td>The computing power of the shop</td><td>Thousands of searches per second, HTTP/2 rapid reset</td></tr></table></div>
`
    },
    {
      heading: 'Amplification: small question, large answer',
      html: `
<p>The attacker sends a small question to foreign servers, with a <b>false sender address</b>: that of the victim. The servers send their large answers there. This needs UDP, because UDP doesn't check the sender with a handshake.</p>
<p>Two things would end this kind of attack: no open servers that answer the whole world, and providers that only let out packets whose sender address really belongs to the customer. That second rule is called <b>BCP 38</b>. On a router, <code>ip verify unicast source reachable-via rx</code> does it: it asks itself whether the way back to this sender would go out of the same port.</p>
`
    },
    {
      heading: 'The SYN flood',
      html: `
<p>For every SYN, a server remembers a half-open connection and waits for the ACK. If a hundred thousand SYNs come with false senders, the list is full, and genuine visitors are turned away. The answer is <b>SYN cookies</b>: the server remembers nothing. It hides what it needs in its own sequence number, and only when the genuine ACK comes back does it work out everything again.</p>
`
    },
    {
      heading: 'Who helps when the line is full?',
      html: `
<p>If more arrives than your line can carry, no firewall behind that line will help. The flood has to be stopped <b>earlier</b>:</p>
<ul><li><b>Scrubbing</b>: your traffic is led through a large cleaning centre, which only passes on the good part, usually through a tunnel.</li><li><b>Anycast</b>: the same address is announced from hundreds of places. Every place only gets its share of the flood.</li><li><b>CDN and proxy</b>: only their addresses are known. Your own server stays hidden and only accepts connections from them.</li><li><b>Blackholing</b>: in an emergency, the provider throws everything to this one address away. The victim is offline, but the neighbours are saved.</li></ul>
`,
      tip: 'Prepare before it happens: the telephone number of the provider, who may decide, a hidden address for your server. In the middle of an attack, nobody finds the contract.'
    }
  ],
  exercises: [
    {
      id: 'ddos-1',
      title: 'The shop is full of nobody',
      instructions: `<p>"The shop doesn't open!" The processor is bored, the line is almost empty. And yet.</p>
<ol><li>Try it as a customer: <code>curl -m 5 http://203.0.113.20/</code></li><li>Look on the server: <code>ss -tan</code>. What are all these lines?</li><li>Look at the setting: <code>sysctl net.ipv4.tcp_syncookies</code>. Switch it on: <code>sudo sysctl -w net.ipv4.tcp_syncookies=1</code></li><li>Try as a customer again.</li></ol>`,
      kind: 'net',
      net: `laptop anna 9,18 ip=198.51.100.10/24 gw=198.51.100.1 label="A customer"
laptop bot 9,78 ip=192.0.2.66/24 gw=192.0.2.1 label="Hired computers"
router isp 38,48 count=4 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 g0/2=203.0.113.1/24 label=Internet
plain sw 64,48 label=Switch
server shop 90,20 ip=203.0.113.20/24 gw=203.0.113.1 label="Shop of Birch"
anna -- isp:g0/0 ms=8
bot -- isp:g0/1 ms=8
isp:g0/2 -- sw
sw -- shop`,
      more: {shop:{sys:{'net.ipv4.tcp_syncookies':0},serve:{http:{backlog:64,pages:{'/':'<h1>Birch & Co.</h1>\n'}}}},
bot:{serve:{trouble:{flood:{to:'203.0.113.20',port:80,rate:30,spoof:'100.64.0.0/16',at:1}}}}},
      open: 'shop',
      h: 290,
      cap: 'shop',
      warm: 20000,
      goals: [
      { t: 'You have seen the half-open connections', f: function (n, h) { return (h.saw('shop', /SYN-RECV/)); } },
      { t: 'SYN cookies are on', f: function (n, h) { return (/= 1/.test(h.show('shop', 'sysctl net.ipv4.tcp_syncookies'))); } },
      { t: 'The customer sees the shop, although the attack goes on', f: function (n, h) { return (h.web('anna', 'http://203.0.113.20/').status === 200); }, keep: true }
    ],
      ask: [
      { q: 'The senders are called 100.64.3.77, 100.64.12.9 and so on. Would blocking these addresses help?', options: [['No, they are made up', 'The attacker writes any sender into the packet. The SYN-ACKs go to computers that never asked.'], ['Yes, if you block the whole provider', 'Which one? The addresses don\'t belong to the attacker at all.'], ['Yes, one after the other', 'You would never finish. The next packet has another address.']], answer: 0 }
    ],
      hint: '<code>ss -tan | grep -c SYN-RECV</code> counts the lines.',
      solution: `@anna
curl -m 5 http://203.0.113.20/
@shop
ss -tan
sysctl net.ipv4.tcp_syncookies
sudo sysctl -w net.ipv4.tcp_syncookies=1
@wait 6
@anna
curl http://203.0.113.20/`
    },
    {
      id: 'ddos-2',
      title: 'What helps against what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['SYN flood', 'Full line', 'Misused as an amplifier'],
      items: [
      { text: 'SYN cookies', bucket: 'SYN flood', why: '' },
      { text: 'A longer list for half-open connections', bucket: 'SYN flood', why: '' },
      { text: 'A scrubbing centre at the provider', bucket: 'Full line', why: '' },
      { text: 'Anycast over many places', bucket: 'Full line', why: '' },
      { text: 'Only answer DNS questions of your own customers', bucket: 'Misused as an amplifier', why: '' },
      { text: 'Rate limits for answers', bucket: 'Misused as an amplifier', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do amplification attacks use UDP?', options: ['UDP is always encrypted', 'UDP is faster on the line', 'UDP doesn\'t check the sender with a handshake', 'TCP can\'t transport large answers'], answer: 2, explain: 'With TCP, the SYN-ACK would go to the wrong address, and nothing more would happen.' },
    { q: 'What does a server with SYN cookies do?', options: ['It remembers nothing until the ACK of the visitor comes back', 'It asks for a password', 'It stores a cookie in the browser', 'It blocks all SYN packets'], answer: 0, explain: 'What it needs stands in the sequence number that it has sent itself.' },
    { q: 'The attack fills your 1 Gbit/s line completely. Where does it have to be stopped?', options: ['In the firewall behind the line', 'On the web server', 'In the switch', 'Before your line, at the provider or in a scrubbing centre'], answer: 3, explain: 'What has already filled the line can\'t be undone behind it.' },
    { q: 'What does BCP 38 ask of providers?', options: ['That they block all UDP packets', 'That they only let out packets whose sender address belongs to the customer', 'That they encrypt all lines', 'That they store all connections'], answer: 1, explain: 'Then nobody could write a false sender into their packets.' }
  ],
  project:
  {
    id: 'ddos-p',
    title: 'Your server attacks others',
    instructions: `<p>A mail from a stranger: "Your DNS server 203.0.113.53 is flooding us!" The server of Birch is being misused: somebody asks it small questions with a false sender.</p>
<ol><li>Look at the packets at <code>ns</code>: questions from 198.51.100.99, who has never asked anything. Compare the sizes.</li><li>In <code>/etc/bind/named.conf</code>, somebody has written <code>allow-recursion { any; };</code>. Allow it only for your own network: <code>allow-recursion { 203.0.113.0/24; };</code>. Then <code>sudo rndc reload</code>.</li><li>The attacker's provider can do its part, too. On the router <code>isp</code>, at the port of the hired computers (<code>g0/1</code>): <code>ip verify unicast source reachable-via rx</code></li></ol>
<p>The own computers still have to be able to look up everything.</p>`,
    kind: 'net',
    files: {
    'ns:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion yes;
  allow-recursion { any; };
  forwarders { 192.0.3.53; };
};
`
  },
    net: `laptop anna 9,18 ip=198.51.100.10/24 gw=198.51.100.1 label="A customer"
laptop bot 9,78 ip=192.0.2.66/24 gw=192.0.2.1 label="Hired computers"
router isp 38,48 count=4 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 g0/2=203.0.113.1/24 g0/3=192.0.3.1/24 label=Internet
plain sw 64,48 label=Switch
server shop 90,20 ip=203.0.113.20/24 gw=203.0.113.1 label="Shop of Birch"
server ns 90,52 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server of Birch"
laptop ben 90,84 ip=203.0.113.10/24 gw=203.0.113.1 dns=203.0.113.53 label="Ben, workshop"
server up 38,84 ip=192.0.3.53/24 gw=192.0.3.1 label="DNS of the provider"
server vic 9,48 ip=198.51.100.99/24 gw=198.51.100.1 label="The victim"
plain sx 22,30 label=" "
anna -- sx
sx -- isp:g0/0 ms=8
bot -- isp:g0/1 ms=8
isp:g0/2 -- sw
sw -- shop
sw -- ns
sw -- ben
isp:g0/3 -- up
vic -- sx`,
    more: {ns:{serve:{dns:{conf:true}}},
up:{serve:{dns:{zones:{'big.example':'@ 300 TXT "' + 'v=big '.repeat(35) + '"\n@ 300 A 203.0.113.80\n'}}}},
bot:{serve:{trouble:{amp:{victim:'198.51.100.99',via:['203.0.113.53'],name:'big.example',type:'TXT',rate:4,at:1}}}}},
    open: 'ns',
    h: 300,
    cap: 'ns',
    warm: 12000,
    goals: [
    { t: 'Strangers get no more answers from the DNS server', f: function (n, h) { return (/REFUSED/.test(h.show('anna', 'dig @203.0.113.53 big.example TXT'))); } },
    { t: 'Ben can still look up everything', f: function (n, h) { return (h.dns('ben', 'big.example', 'A').join() === '203.0.113.80'); }, keep: true },
    { t: 'The router throws false senders away', f: function (n, h) { return (/interface GigabitEthernet0\/1[^!]*ip verify unicast source reachable-via rx/.test(h.config('isp'))); } },
    { t: 'The victim is left in peace', f: function (n, h) { return ((function () { var hit = 0, off = n.on(function (w, x) { if (w === 'rx' && x.to.dev.name === 'vic' && x.f.type === 'ip4' && x.f.p.proto === 'udp') hit++; }); n.run(5000); off(); return hit === 0; })()); } }
  ],
    hint: 'In place of <code>any</code> comes the network, and a semicolon after every part.<br>On <code>isp</code>: <code>enable</code>, <code>configure terminal</code>, <code>interface g0/1</code>',
    solfiles: {
    'ns:/etc/bind/named.conf': `options {
  directory "/etc/bind";
  recursion yes;
  allow-recursion { 203.0.113.0/24; };
  forwarders { 192.0.3.53; };
};
`
  },
    solution: `@write ns:/etc/bind/named.conf
@ns
sudo rndc reload
@isp
enable
configure terminal
interface g0/1
ip verify unicast source reachable-via rx
end
@wait 5
@anna
dig @203.0.113.53 big.example TXT
@ben
dig big.example TXT`
  }
});
