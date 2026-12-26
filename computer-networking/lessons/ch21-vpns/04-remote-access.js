window.LESSONS.push({
  id: 'remote-access',
  title: 'Remote access today',
  summary: 'Full or split tunnel, mesh networks, and why some companies do without a VPN altogether.',
  sections: [
    {
      heading: 'Which packets go through the tunnel?',
      html: `
<p>Anna at home wants to watch a film and open the price list. Should the film take the way through the office?</p>
<ul><li><b>Split tunnel</b>: only the company's addresses go through the tunnel. Everything else takes the normal way. Saves the office's line, and video calls run better.</li><li><b>Full tunnel</b>: everything goes through the office. It has the full view and the full load. In a hotel with an unknown Wi-Fi, this can be just what you want.</li></ul>
<p>In WireGuard, it is one line: <code>AllowedIPs = 10.8.0.0/24, 10.1.0.0/24</code> or <code>AllowedIPs = 0.0.0.0/0, ::/0</code>.</p>
`
    },
    {
      heading: 'Don\'t forget DNS',
      html: `
<p>A frequent hole: the pages travel through the tunnel, but the <b>questions for names</b> still go to the hotel. It then can't read what Cleo does, but it knows each page that she visits. This is called a <b>DNS leak</b>. The remedy is a line <code>DNS = 10.1.0.20</code> in the file, or the setting "Use the VPN's DNS". The same line is needed so that internal names like <code>files.birch</code> work at all.</p>
<p>IPv6 is the second hole: if only <code>0.0.0.0/0</code> stands in the file, IPv6 takes the way past the tunnel. That's why <code>::/0</code> belongs with it.</p>
`
    },
    {
      heading: 'Four ways to work from afar',
      html: `
<ul><li><b>The classic</b>: a VPN gateway at the edge of the office. Known, and easy to understand. But it is a door that the whole internet can see. In recent years, attackers have broken into many companies through exactly these devices, above all through <b>SSL VPN</b> portals. Some makers are giving them up; Fortinet removed the SSL VPN tunnel from its firewalls in 2025 and tells its customers to change to IPsec.</li><li><b>A mesh</b>: every device speaks directly with every other one, with WireGuard underneath. A central service only hands out keys and rules. Tailscale, NetBird, ZeroTier and Headscale work like that. No open port is needed, because both sides call at the same time, with the hole-punching from the chapter on NAT.</li><li><b>Access per application</b> (ZTNA): nobody gets into the network at all. A gateway checks person and device, and then connects them to <b>one</b> application.</li><li><b>Not needed</b>: if everything is a web page with good login behind HTTPS, there may be nothing left to tunnel.</li></ul>
`,
      tip: 'What you see advertised as a "VPN" is something else: a company that you send all your traffic to. Your provider then sees nothing, but this company sees everything that your provider saw before. You have moved the trust, not removed it.'
    }
  ],
  exercises: [
    {
      id: 'remote-access-1',
      title: 'From split to full',
      instructions: `<p>Cleo's tunnel is running, but only for the office. The hotel sees every page that she opens, and every name that she asks for. Change her file so that <b>everything</b> goes through the office, names included. The office's DNS server is <code>10.1.0.20</code>.</p>`,
      kind: 'net',
      net: `laptop anna 9,18 ip=192.168.1.10/24 gw=192.168.1.1 dns=192.168.1.1 label="Anna, home"
router home 28,18 g0/0=192.168.1.1/24 g0/1=100.64.1.2/30 label="Home router"
laptop cleo 9,76 ip=172.16.5.20/24 gw=172.16.5.1 dns=172.16.5.1 label="Cleo, hotel"
router hotel 28,76 g0/0=172.16.5.1/24 g0/1=100.64.2.2/30 label="Hotel"
router isp 48,47 count=4 g0/0=100.64.1.1/30 g0/1=100.64.2.1/30 g0/2=198.51.100.1/30 g0/3=203.0.113.1/24 label=Internet
server web 48,86 ip=203.0.113.10/24 gw=203.0.113.1 label="www.example"
server gate 70,47 cards=wan,lan ip=198.51.100.2/30 gw=198.51.100.1 label="gate, office"
server files 91,47 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
anna -- home:g0/0
home:g0/1 -- isp:g0/0 ms=5
cleo -- hotel:g0/0
hotel:g0/1 -- isp:g0/1 ms=8
isp:g0/3 -- web
isp:g0/2 -- gate:wan ms=5
gate:lan -- files
config home
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.1.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end
config hotel
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.2.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end`,
      more: {gate:{forward:true,more:[{on:'lan',ip:'10.1.0.1/24'}],serve:{nft:true,wg:true},files:{'/etc/nftables.conf':'table ip nat {\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n','/etc/wireguard/server.key':'uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\n','/etc/wireguard/server.pub':'iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\nAddress = 10.8.0.1/24\nListenPort = 51820\n\n[Peer]\nPublicKey = Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\nAllowedIPs = 10.8.0.2/32\n\n[Peer]\nPublicKey = P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\nAllowedIPs = 10.8.0.3/32\n'}},
anna:{files:{'/etc/wireguard/anna.key':'aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\n','/etc/wireguard/anna.pub':'Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\n'}},
cleo:{files:{'/etc/wireguard/cleo.key':'UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\n','/etc/wireguard/cleo.pub':'P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\nAddress = 10.8.0.3/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24, 10.1.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}},echo:{port:445},dns:{zones:{'files.birch':'@ 300 A 10.1.0.20\n','www.example':'@ 300 A 203.0.113.10\n'}}}},
web:{serve:{http:{pages:{'/':'Hello from the internet\n'}}}}},
      open: 'cleo',
      h: 280,
      cap: 'hotel',
      goals: [
      { t: 'The way to the internet leads through the office', f: function (n, h) { return (/^ 1 +10\.8\.0\.1 /m.test(h.show('cleo', 'traceroute -n 203.0.113.10'))); } },
      { t: 'She asks the office for names', f: function (n, h) { return (/10\.1\.0\.20/.test(h.show('cleo', 'cat /etc/resolv.conf'))); } },
      { t: '<code>http://www.example/</code> opens', f: function (n, h) { return (h.web('cleo', 'http://www.example/').status === 200); } },
      { t: 'Internal names work too', f: function (n, h) { return (h.web('cleo', 'http://files.birch/').status === 200); } },
      { t: 'IPv6 doesn\'t slip past', f: function (n, h) { return (/allowed ips:.*::\/0/.test(h.show('cleo', 'sudo wg'))); } }
    ],
      ask: [
      { q: 'Which address does www.example see when Cleo visits it?', options: [['198.51.100.2, the office\'s address', 'For the web page, she is sitting in the office.'], ['172.16.5.20, her address in the hotel', 'This one doesn\'t leave the hotel.'], ['10.8.0.3', 'It is private. The office translates it.']], answer: 0 }
    ],
      hint: '<code>sudo wg-quick down wg0</code>, then change the file: <code>AllowedIPs = 0.0.0.0/0, ::/0</code>, and above it in <code>[Interface]</code>: <code>DNS = 10.1.0.20</code>.',
      solfiles: {
      'cleo:/etc/wireguard/wg0.conf': `[Interface]
PrivateKey = UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=
Address = 10.8.0.3/24
DNS = 10.1.0.20

[Peer]
PublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=
AllowedIPs = 0.0.0.0/0, ::/0
Endpoint = 198.51.100.2:51820
PersistentKeepalive = 25
`
    },
      solution: `@cleo
traceroute -n 203.0.113.10
sudo wg-quick down wg0
@write cleo:/etc/wireguard/wg0.conf
@cleo
sudo wg-quick up wg0
traceroute -n 203.0.113.10
curl http://www.example/
curl http://files.birch/`
    },
    {
      id: 'remote-access-2',
      title: 'Which way fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Classic VPN', 'Mesh', 'Access per application'],
      items: [
      { text: 'Two offices are to be joined, with printers, tills and file servers', bucket: 'Classic VPN', why: 'Site to site, with IPsec or WireGuard between the routers.' },
      { text: 'A machine from 2009 only speaks an old protocol of its own', bucket: 'Classic VPN', why: 'It needs a real network connection.' },
      { text: 'Five people with laptops, three small servers with different providers, no office', bucket: 'Mesh', why: 'There is no middle, so there is no place for a gateway.' },
      { text: 'A computer at home behind a provider that shares addresses', bucket: 'Mesh', why: 'Nobody can call it from outside, but hole-punching works.' },
      { text: 'A tax adviser needs one page, for two weeks', bucket: 'Access per application', why: 'Give them exactly this page, not the network.' },
      { text: '800 employees use twenty web applications with their own devices', bucket: 'Access per application', why: 'Check person and device for each one.' }
    ]
    },
    {
      id: 'remote-access-3',
      title: 'The film evening',
      instructions: `<p>Since everybody works from home, the office's line is full every day at ten in the morning, when the video meeting begins. All laptops use a full tunnel. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Split tunnel: at least the video service goes out directly, the company\'s addresses go through the tunnel', why: 'The makers of video services recommend exactly that. They are encrypted anyway.' },
      { text: 'Turn off encryption, it takes time', why: 'It takes hardly any. The line is full because everything passes through it twice.' },
      { text: 'Forbid video meetings', why: 'It would work, but nobody would thank you.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is a split tunnel?', options: ['Two tunnels for more speed', 'Only certain addresses go through the tunnel, the rest takes the normal way', 'A tunnel that is broken', 'A tunnel for two people'], answer: 1, explain: 'In WireGuard, <code>AllowedIPs</code> decides that.' },
    { q: 'Cleo\'s pages go through the tunnel, but the hotel still knows which ones she visits. How?', options: ['It has broken the encryption', 'It has her private key', 'Her DNS questions still go to the hotel\'s server', 'It reads her screen'], answer: 2, explain: 'A DNS leak. Name the office\'s DNS server in the tunnel\'s settings.' },
    { q: 'What does the central service of a mesh VPN such as Tailscale do?', options: ['It decrypts and checks all traffic', 'It stores all private keys', 'It replaces the internet provider', 'It hands out public keys, addresses and rules; the devices speak directly with each other'], answer: 3, explain: 'If two devices don\'t find a direct way, a relay helps. It only sees encrypted packets.' },
    { q: 'Somebody buys a "VPN" subscription for privacy. Who can now see which servers they visit?', options: ['The VPN company, instead of their own provider', 'Nobody at all', 'Only the police', 'Everybody in the same Wi-Fi'], answer: 0, explain: 'Trust has moved. Whether that is better depends on whom you trust more.' }
  ],
  project:
  {
    id: 'remote-access-p',
    title: 'Inside, but not everywhere',
    instructions: `<p>Up to now, everybody who gets into the tunnel can reach everything in the office. Change that with the firewall on <code>gate</code>. The address in the tunnel is tied to the key, so you can rely on it.</p>
<ol><li>Anna (<code>10.8.0.2</code>) reaches the file server on ports 80 and 445.</li><li>Cleo (<code>10.8.0.3</code>) only reaches the price list, port 80, and the names, UDP port 53.</li><li>Whatever else comes out of the tunnel is thrown away and counted.</li><li>Answers and the way of the office to the internet still work.</li></ol>`,
    kind: 'net',
    net: `laptop anna 9,18 ip=192.168.1.10/24 gw=192.168.1.1 dns=192.168.1.1 label="Anna, home"
router home 28,18 g0/0=192.168.1.1/24 g0/1=100.64.1.2/30 label="Home router"
laptop cleo 9,76 ip=172.16.5.20/24 gw=172.16.5.1 dns=172.16.5.1 label="Cleo, hotel"
router hotel 28,76 g0/0=172.16.5.1/24 g0/1=100.64.2.2/30 label="Hotel"
router isp 48,47 count=4 g0/0=100.64.1.1/30 g0/1=100.64.2.1/30 g0/2=198.51.100.1/30 g0/3=203.0.113.1/24 label=Internet
server web 48,86 ip=203.0.113.10/24 gw=203.0.113.1 label="www.example"
server gate 70,47 cards=wan,lan ip=198.51.100.2/30 gw=198.51.100.1 label="gate, office"
server files 91,47 ip=10.1.0.20/24 gw=10.1.0.1 label="File server"
anna -- home:g0/0
home:g0/1 -- isp:g0/0 ms=5
cleo -- hotel:g0/0
hotel:g0/1 -- isp:g0/1 ms=8
isp:g0/3 -- web
isp:g0/2 -- gate:wan ms=5
gate:lan -- files
config home
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.1.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end
config hotel
 access-list 1 permit any
 ip nat inside source list 1 interface g0/1 overload
 ip route 0.0.0.0 0.0.0.0 100.64.2.1
 interface g0/0
  ip nat inside
 interface g0/1
  ip nat outside
end`,
    more: {gate:{forward:true,more:[{on:'lan',ip:'10.1.0.1/24'}],serve:{nft:true,wg:true},files:{'/etc/nftables.conf':'flush ruleset\n\ntable inet filter {\n  chain forward {\n    type filter hook forward priority filter; policy accept;\n  }\n}\n\ntable ip nat {\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n','/etc/wireguard/server.key':'uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\n','/etc/wireguard/server.pub':'iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = uL1muqVTtqfe4F3awR96i8t0P5KfYHbcJC1mqH2iJ3o=\nAddress = 10.8.0.1/24\nListenPort = 51820\n\n[Peer]\nPublicKey = Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\nAllowedIPs = 10.8.0.2/32\n\n[Peer]\nPublicKey = P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\nAllowedIPs = 10.8.0.3/32\n'}},
anna:{files:{'/etc/wireguard/anna.key':'aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\n','/etc/wireguard/anna.pub':'Q7SMgoDZG22ab+za9hVTUleAlBd+XJbbijeakF52N0A=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = aHAzdhNwy+QLareFeuTZfrVofbim3C0RShGyIIJOAFI=\nAddress = 10.8.0.2/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24, 10.1.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
cleo:{files:{'/etc/wireguard/cleo.key':'UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\n','/etc/wireguard/cleo.pub':'P9xqSsy528QpS2Wx/j0cUfVslziGC0VxJvfNAOYZOSQ=\n','/etc/wireguard/wg0.conf':'[Interface]\nPrivateKey = UKmymPyZNER6YNWLhS/sndZ/C2Z06SOI0efAAhr5u3w=\nAddress = 10.8.0.3/24\n\n[Peer]\nPublicKey = iY0PHoP48yNSbv4EDllYi9SabgcN35lb+aJNGG3Z0jU=\nAllowedIPs = 10.8.0.0/24, 10.1.0.0/24\nEndpoint = 198.51.100.2:51820\nPersistentKeepalive = 25\n'}, serve:{wg:true}},
files:{serve:{http:{pages:{'/':'Price list, only for us\n'}},echo:{port:445},dns:{zones:{'files.birch':'@ 300 A 10.1.0.20\n','www.example':'@ 300 A 203.0.113.10\n'}}}},
web:{serve:{http:{pages:{'/':'Hello from the internet\n'}}}}},
    open: 'gate',
    h: 290,
    cap: 'gate',
    goals: [
    { t: 'Anna reaches both ports', f: function (n, h) { return (h.web('anna', 'http://10.1.0.20/').status === 200 && h.open('anna', '10.1.0.20', 445)); }, keep: true },
    { t: 'Cleo reaches the price list and gets names', f: function (n, h) { return (h.web('cleo', 'http://10.1.0.20/').status === 200 && h.dns('cleo', 'www.example', 'A', '10.1.0.20').length > 0); }, keep: true },
    { t: 'Cleo doesn\'t get any further', f: function (n, h) { return (!h.open('cleo', '10.1.0.20', 445) && !h.ping('cleo', '10.1.0.20')); } },
    { t: 'The office is protected by default', f: function (n, h) { return (/hook forward[^\n]*policy drop/.test(h.show('gate', 'sudo nft list ruleset'))); } },
    { t: 'The file server still gets onto the internet', f: function (n, h) { return (h.web('files', 'http://203.0.113.10/').status === 200); }, keep: true }
  ],
    hint: '<code>iifname "wg0" ip saddr 10.8.0.2 oifname "lan" tcp dport { 80, 445 } accept</code><br>Begin with <code>ct state established,related accept</code>, and don\'t forget <code>iifname "lan" oifname "wan" accept</code>.',
    solfiles: {
    'gate:/etc/nftables.conf': `flush ruleset

table inet filter {
  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "lan" oifname "wan" accept
    iifname "wg0" ip saddr 10.8.0.2 ip daddr 10.1.0.20 tcp dport { 80, 445 } accept
    iifname "wg0" ip saddr 10.8.0.3 ip daddr 10.1.0.20 tcp dport 80 accept
    iifname "wg0" ip saddr 10.8.0.3 ip daddr 10.1.0.20 udp dport 53 accept
    counter
  }
}

table ip nat {
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" masquerade
  }
}
`
  },
    solution: `@write gate:/etc/nftables.conf
@gate
sudo nft -c -f /etc/nftables.conf
sudo nft -f /etc/nftables.conf
@cleo
curl http://10.1.0.20/
nc -vz -w 3 10.1.0.20 445
@anna
nc -vz -w 3 10.1.0.20 445
@gate
sudo nft list ruleset`
  }
});
