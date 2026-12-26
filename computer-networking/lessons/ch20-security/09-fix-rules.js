window.LESSONS.push({
  id: 'fix-rules',
  title: 'Break-fix: firewall rules',
  summary: 'Five rule sets that block too much or too little. Find the line that is to blame.',
  sections: [
    {
      heading: 'First ask, then change',
      html: `
<p>With firewalls, the greatest temptation is: "Allow everything for a moment, and see whether it works then." Often, that moment lasts for years. There is a better way: let the rules themselves tell you which one it was. They count.</p>
`
    },
    {
      heading: 'Tools that find the rule',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Cisco</th><th>Linux</th></tr><tr><td>Which rules exist?</td><td><code>show access-lists</code></td><td><code>sudo nft -a list ruleset</code></td></tr><tr><td>Which one counts up?</td><td>The number behind the rule</td><td><code>counter</code> in the rule</td></tr><tr><td>Where is the list used?</td><td><code>show running-config interface g0/1</code></td><td>The line with <code>hook</code></td></tr><tr><td>What is remembered?</td><td><code>show ip nat translations</code></td><td><code>sudo conntrack -L</code></td></tr><tr><td>What was thrown away?</td><td><code>log</code> at the rule, <code>show logging</code></td><td><code>log prefix</code>, <code>/var/log/kern.log</code></td></tr></table></div>
<p>Three causes stand behind most tickets: the <b>order</b> (a wide rule stands before the narrow one), the <b>invisible deny</b> at the end, and the <b>way back</b> that somebody forgot.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-rules-1',
      title: 'Ticket 1: the workshop still gets in',
      instructions: `<p>"We forbade the workshop to open the file server. The rule is there, I can see it! But Ben still opens the price list." His network is 10.0.20.0/24, the file server is 10.0.30.30.</p>`,
      kind: 'net',
      net: `laptop anna 9,18 ip=10.0.10.10/24 gw=10.0.10.1 label="Anna, office"
laptop ben 9,72 ip=10.0.20.10/24 gw=10.0.20.1 label="Ben, workshop"
router r1 46,45 count=4 g0/0=10.0.10.1/24 g0/1=10.0.20.1/24 g0/2=10.0.30.1/24 g0/3=203.0.113.2/24 label=r1
switch sw 70,72 label=Switch
server shop 91,48 ip=10.0.30.20/24 gw=10.0.30.1 label="Shop server"
server files 91,84 ip=10.0.30.30/24 gw=10.0.30.1 label="File server"
server out 91,12 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
anna -- r1:g0/0
ben -- r1:g0/1
r1:g0/2 -- sw
sw -- shop
sw -- files
r1:g0/3 -- out
config r1
 ip access-list extended FROM-WORKSHOP
  permit tcp 10.0.20.0 0.0.0.255 any eq 80
  permit icmp any any
  deny ip 10.0.20.0 0.0.0.255 host 10.0.30.30
  permit ip any any
 interface g0/1
  ip access-group FROM-WORKSHOP in
end`,
      more: {shop:{serve:{http:{pages:{'/':'Birch shop\n'}},ssh:{users:{tom:'oak7'}},echo:{port:5432}}},
files:{serve:{http:{pages:{'/':'Price list\n'}},echo:{port:445}}},
out:{serve:{http:{pages:{'/':'Outside\n'}}}}},
      open: 'r1',
      h: 270,
      cap: 'r1',
      goals: [
      { t: 'You have looked at the counters', f: function (n, h) { return (h.ran('r1', /^(do )?sh\w* (ip )?acc/)); } },
      { t: 'Ben doesn\'t reach the file server any more, in no way', f: function (n, h) { return (!h.open('ben', '10.0.30.30', 80) && !h.open('ben', '10.0.30.30', 445) && !h.ping('ben', '10.0.30.30')); } },
      { t: 'Shop page and internet still work for him', f: function (n, h) { return (h.web('ben', 'http://10.0.30.20/').status === 200 && h.web('ben', 'http://203.0.113.50/').status === 200); }, keep: true },
      { t: 'Anna isn\'t affected', f: function (n, h) { return (h.web('anna', 'http://10.0.30.30/').status === 200); }, keep: true }
    ],
      ask: [
      { q: 'Why did the deny rule have no effect?', options: [['A wider rule stands before it, and the first one that fits decides', '<code>permit tcp ... any eq 80</code> also fits the file server.'], ['The wildcard is wrong', '10.0.20.0 with 0.0.0.255 fits Ben exactly.'], ['Deny only works with out', 'It works in both directions.']], answer: 0 }
    ],
      hint: 'Every rule has a number. With a smaller number, you put a rule in front: <code>ip access-list extended FROM-WORKSHOP</code>, <code>no 30</code>, then <code>5 deny ip 10.0.20.0 0.0.0.255 host 10.0.30.30</code>',
      solution: `@ben
curl http://10.0.30.30/
@r1
enable
show access-lists
configure terminal
ip access-list extended FROM-WORKSHOP
no 30
5 deny ip 10.0.20.0 0.0.0.255 host 10.0.30.30
end
show access-lists
@ben
curl -m 3 http://10.0.30.30/`
    },
    {
      id: 'fix-rules-2',
      title: 'Ticket 2: nobody gets out any more',
      instructions: `<p>"Since Tom tidied up the firewall yesterday, no page opens. But the rule for the internet is there!" It is about <code>gate</code>.</p>`,
      kind: 'net',
      net: `laptop anna 9,16 ip=10.0.10.10/24 gw=10.0.10.1 label="Anna, office"
server files 9,76 ip=10.0.10.20/24 gw=10.0.10.1 label="File server"
switch sw1 28,46 label="Office switch"
server gate 51,46 cards=lan,dmz,wan ip=10.0.10.1/24 gw=203.0.113.1 label="gate, the firewall"
server web 51,86 ip=10.0.20.80/24 gw=10.0.20.1 label="Web server"
router net 72,46 g0/0=203.0.113.1/24 g0/1=198.51.100.1/24 label=Internet
laptop cust 92,16 ip=198.51.100.50/24 gw=198.51.100.1 label="A customer"
anna -- sw1
files -- sw1
sw1 -- gate:lan
gate:dmz -- web
gate:wan -- net:g0/0 ms=5
net:g0/1 -- cust ms=8`,
      more: {gate:{forward:true,more:[{on:'dmz',ip:'10.0.20.1/24'},{on:'wan',ip:'203.0.113.10/24'}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\n\ntable inet filter {\n  chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    icmp type echo-request accept\n    iifname "lan" tcp dport 22 accept\n  }\n  chain forward {\n    type filter hook forward priority filter; policy drop;\n    iifname "lan" oifname "wan" counter accept\n    iifname "lan" oifname "dmz" counter accept\n    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 counter accept\n    counter log prefix "blocked: " drop\n  }\n}\n\ntable ip nat {\n  chain prerouting {\n    type nat hook prerouting priority dstnat;\n    iifname "wan" tcp dport 80 dnat to 10.0.20.80\n  }\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n'}},
web:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co. shop</h1>\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{port:8080,pages:{'/':'Price list, only for us\n'}},ssh:{users:{tom:'oak7'}},echo:{port:445}}},
cust:{serve:{http:{port:80,pages:{'/':'A page on the internet\n'}}}}},
      open: 'gate',
      h: 270,
      cap: 'gate',
      goals: [
      { t: 'You have read what is thrown away', f: function (n, h) { return (h.saw('gate', /blocked: IN=wan OUT=lan/) || h.saw('gate', /blocked: IN=dmz OUT=wan/)); } },
      { t: 'The office gets to the internet', f: function (n, h) { return (h.web('anna', 'http://198.51.100.50/').status === 200); } },
      { t: 'Customers see the shop', f: function (n, h) { return (h.web('cust', 'http://203.0.113.10/').status === 200); } },
      { t: 'Nothing else was opened', f: function (n, h) { return (!h.open('web', '10.0.10.20', 8080) && !h.open('web', '198.51.100.50', 80)); }, keep: true }
    ],
      ask: [
      { q: 'What do the lines in the log show?', options: [['An attack from outside', 'The sender is the page that Anna has just called.'], ['Anna\'s requests are blocked', 'They stand there with IN=lan OUT=wan, and those are accepted.'], ['The answers are blocked: IN=wan OUT=lan', 'The questions get out, the answers don\'t get back in. The rule with <code>ct state</code> was tidied away.']], answer: 2 }
    ],
      hint: '<code>tail /var/log/kern.log</code> shows the direction.<br>At the very top of <code>chain forward</code>: <code>ct state established,related accept</code>',
      solfiles: {
      'gate:/etc/nftables.conf': `flush ruleset

table inet filter {
  chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    icmp type echo-request accept
    iifname "lan" tcp dport 22 accept
  }
  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "lan" oifname "wan" counter accept
    iifname "lan" oifname "dmz" counter accept
    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 counter accept
    counter log prefix "blocked: " drop
  }
}

table ip nat {
  chain prerouting {
    type nat hook prerouting priority dstnat;
    iifname "wan" tcp dport 80 dnat to 10.0.20.80
  }
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" masquerade
  }
}
`
    },
      solution: `@anna
curl -m 4 http://198.51.100.50/
@gate
tail -n 4 /var/log/kern.log
@write gate:/etc/nftables.conf
@gate
sudo nft -c -f /etc/nftables.conf
sudo nft -f /etc/nftables.conf
@anna
curl http://198.51.100.50/`
    },
    {
      id: 'fix-rules-3',
      title: 'Ticket 3: new laptops get no address',
      instructions: `<p>"Everybody who was here yesterday can work. But new laptops and those that restart get no address." On r1, a list for the office was put in place yesterday evening. DHCP and DNS run on the server 10.0.30.20.</p>`,
      kind: 'net',
      net: `laptop anna 9,18 ip=10.0.10.10/24 gw=10.0.10.1 dns=10.0.30.20 label="Anna, never switched off"
laptop fresh 9,74 dhcp=yes label="A new laptop"
switch sw 28,46 label=Switch
router r1 52,46 g0/0=10.0.10.1/24 g0/1=10.0.30.1/24 g0/2=203.0.113.2/24 label=r1
server srv 90,74 ip=10.0.30.20/24 gw=10.0.30.1 label="DHCP and DNS"
server out 90,18 ip=203.0.113.50/24 gw=203.0.113.2 label="www.example"
anna -- sw
fresh -- sw
sw -- r1:g0/0
r1:g0/1 -- srv
r1:g0/2 -- out
config r1
 ip access-list extended OFFICE
  permit tcp 10.0.10.0 0.0.0.255 any eq 80
  permit tcp 10.0.10.0 0.0.0.255 any eq 443
  permit udp 10.0.10.0 0.0.0.255 host 10.0.30.20 eq 53
  permit icmp 10.0.10.0 0.0.0.255 any
  deny ip any any
 interface g0/0
  ip helper-address 10.0.30.20
  ip access-group OFFICE in
end`,
      more: {srv:{serve:{dhcp:{net:'10.0.10.0/24',from:'10.0.10.100',to:'10.0.10.150',router:'10.0.10.1',dns:['10.0.30.20']},dns:{zones:{'www.example':'@ 300 A 203.0.113.50\n'}}}},
out:{serve:{http:{pages:{'/':'It works\n'}}}}},
      open: 'r1',
      h: 270,
      cap: 'r1',
      goals: [
      { t: 'The new laptop gets an address', f: function (n, h) { return (/^10\.0\.10\.1\d\d/.test(h.addr('fresh'))); } },
      { t: 'It opens www.example', f: function (n, h) { return (h.web('fresh', 'http://www.example/').status === 200); } },
      { t: 'The list is still in place, and not open for everything', f: function (n, h) { return (/ip access-group OFFICE in/.test(h.config('r1')) && !/permit ip any any/.test(h.config('r1')) && !h.open('anna', '10.0.30.20', 22)); }, keep: true }
    ],
      ask: [
      { q: 'Which sender address does a laptop have when it asks for its first address?', options: [['10.0.10.0', 'That is the name of the network.'], ['0.0.0.0', 'So no rule fits that begins with 10.0.10.0. It asks from port 68 to 255.255.255.255, port 67.'], ['169.254.0.1', 'It would only give itself such an address if nobody answers.']], answer: 1 }
    ],
      hint: 'The rule: <code>permit udp any eq bootpc any eq bootps</code>. It has to stand before the <code>deny ip any any</code>, so give it a small number.<br>Then on the laptop: <code>sudo dhclient eth0</code>',
      solution: `@r1
enable
show access-lists
configure terminal
ip access-list extended OFFICE
5 permit udp any eq bootpc any eq bootps
end
@fresh
sudo dhclient eth0
ip addr
curl http://www.example/`
    },
    {
      id: 'fix-rules-4',
      title: 'Ticket 4: small pages yes, large pages no',
      instructions: `<p>"The start page of the shop opens. The page with all the chairs begins to load and then hangs, but only for customers outside!" On r1, somebody blocked all ICMP "for security". The line between r1 and the provider can only carry packets of up to 1400 bytes.</p>`,
      kind: 'net',
      net: `server shop 9,46 ip=10.0.30.20/24 gw=10.0.30.1 label="Shop server"
router r1 32,46 g0/0=10.0.30.1/24 g0/1=10.255.0.1/30 label=r1
router isp 60,46 g0/0=10.255.0.2/30 g0/1=10.255.1.1/30 label=Provider
router far 78,46 g0/0=10.255.1.2/30 g0/1=198.51.100.1/24 label=" "
laptop cust 93,46 ip=198.51.100.50/24 gw=198.51.100.1 label="A customer"
shop -- r1:g0/0
r1:g0/1 -- isp:g0/0
isp:g0/1 -- far:g0/0
far:g0/1 -- cust
config r1
 ip route 0.0.0.0 0.0.0.0 10.255.0.2
 ip access-list extended OUTSIDE
  deny icmp any any
  permit tcp any host 10.0.30.20 eq 80
  permit tcp any any established
 interface g0/1
  ip access-group OUTSIDE in
end
config isp
 ip route 10.0.30.0 255.255.255.0 10.255.0.1
 ip route 198.51.100.0 255.255.255.0 10.255.1.2
 interface g0/1
  mtu 1400
end
config far
 ip route 0.0.0.0 0.0.0.0 10.255.1.1
 interface g0/0
  mtu 1400
end`,
      more: {shop:{serve:{http:{pages:{'/':'<h1>Birch & Co.</h1>\n','/chairs':('Chair, oak, light, with a back. ').repeat(260)+'THE END\n'}}}}},
      open: 'cust',
      h: 220,
      cap: 'r1',
      goals: [
      { t: 'You have seen it hang', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'cust' && /curl .*chairs/.test(l.line); })); } },
      { t: 'The large page arrives completely', f: function (n, h) { return (/THE END/.test(h.web('cust', 'http://10.0.30.20/chairs').body || '')); } },
      { t: 'Ping from outside is still blocked', f: function (n, h) { return (!h.ping('cust', '10.0.30.20')); }, keep: true },
      { t: 'Only the needed kind of ICMP was opened', f: function (n, h) { return (!/permit (icmp|ip) any any\s*$/m.test(h.config('r1'))); }, keep: true }
    ],
      ask: [
      { q: 'What was in the blocked message?', options: [['The password of the customer', 'ICMP doesn\'t transport such things.'], ['"Fragmentation needed, next MTU 1400"', 'The router says: your packets are too large for the next stretch. The server never heard it, and sent the same large packets again and again.'], ['An attack', 'It came from the provider\'s router, and with good reason.']], answer: 1 }
    ],
      hint: '<code>permit icmp any any packet-too-big</code>, before the <code>deny icmp</code>. So with a small number, for example 5.',
      solution: `@cust
curl http://10.0.30.20/
curl -m 6 http://10.0.30.20/chairs
@r1
enable
show access-lists
configure terminal
ip access-list extended OUTSIDE
5 permit icmp any any packet-too-big
end
@cust
curl http://10.0.30.20/chairs`
    }
  ],
  quiz: [
    { q: 'A rule has zero hits, although the traffic exists. What do you look at first?', options: ['The version of the firewall', 'Whether a wider rule before it already fits', 'The cable', 'The time'], answer: 1, explain: 'Or the list hangs on another interface, or in the other direction.' },
    { q: 'The first packets get out, but no answer comes in. What is typically missing?', options: ['A second default route', 'A certificate', 'The rule for established connections', 'A VLAN'], answer: 2, explain: 'Look at the log: the direction of the blocked packets tells you.' },
    { q: 'Why is blocking all ICMP a bad idea?', options: ['Because ping is so useful for attackers', 'Because routers then crash', 'Because ICMP is encrypted', 'Because "packet too big" and other messages are needed for the network to work'], answer: 3, explain: 'Allow the kinds that are needed, and limit the rest.' },
    { q: 'A rule for a published server doesn\'t fit after DNAT. What is often the cause?', options: ['The rule names the public address, but the destination has already been translated', 'NAT only works with UDP', 'The server is too slow', 'Two rules have the same number'], answer: 0, explain: 'In nftables, and in most firewalls today, the filter sees the internal address.' }
  ],
  project:
  {
    id: 'fix-rules-p',
    title: 'Moving day for the firewall',
    instructions: `<p>The rules for <code>gate</code> were copied from the old firewall. Three things are wrong. In the end, this has to be true:</p>
<ol><li>Customers see the shop at <code>http://203.0.113.10/</code>.</li><li>The office reaches the internet, and the web server on port 22.</li><li>The web server doesn't reach the office at all.</li></ol>
<p>You can find each mistake with <code>sudo nft -a list ruleset</code>, the counters and <code>/var/log/kern.log</code>.</p>`,
    kind: 'net',
    net: `laptop anna 9,16 ip=10.0.10.10/24 gw=10.0.10.1 label="Anna, office"
server files 9,76 ip=10.0.10.20/24 gw=10.0.10.1 label="File server"
switch sw1 28,46 label="Office switch"
server gate 51,46 cards=lan,dmz,wan ip=10.0.10.1/24 gw=203.0.113.1 label="gate, the firewall"
server web 51,86 ip=10.0.20.80/24 gw=10.0.20.1 label="Web server"
router net 72,46 g0/0=203.0.113.1/24 g0/1=198.51.100.1/24 label=Internet
laptop cust 92,16 ip=198.51.100.50/24 gw=198.51.100.1 label="A customer"
anna -- sw1
files -- sw1
sw1 -- gate:lan
gate:dmz -- web
gate:wan -- net:g0/0 ms=5
net:g0/1 -- cust ms=8`,
    more: {gate:{forward:true,more:[{on:'dmz',ip:'10.0.20.1/24'},{on:'wan',ip:'203.0.113.10/24'}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\n\ntable inet filter {\n  chain input {\n    type filter hook input priority filter; policy drop;\n    ct state established,related accept\n    icmp type echo-request accept\n    iifname "lan" tcp dport 22 accept\n  }\n  chain forward {\n    type filter hook forward priority filter; policy drop;\n    ct state established,related accept\n    iifname "lan" oifname "wan" counter accept\n    oifname "lan" counter accept\n    oifname "dmz" counter log prefix "blocked: " drop\n    iifname "lan" oifname "dmz" ip daddr 10.0.20.80 tcp dport { 22, 80 } counter accept\n    iifname "wan" oifname "dmz" ip daddr 203.0.113.10 tcp dport 80 counter accept\n    counter log prefix "blocked: " drop\n  }\n}\n\ntable ip nat {\n  chain prerouting {\n    type nat hook prerouting priority dstnat;\n    iifname "wan" tcp dport 80 dnat to 10.0.20.80\n  }\n  chain postrouting {\n    type nat hook postrouting priority srcnat;\n    oifname "wan" masquerade\n  }\n}\n'}},
web:{serve:{http:{port:80,pages:{'/':'<h1>Birch & Co. shop</h1>\n'}},ssh:{users:{tom:'oak7'}}}},
files:{serve:{http:{port:8080,pages:{'/':'Price list, only for us\n'}},ssh:{users:{tom:'oak7'}},echo:{port:445}}},
cust:{serve:{http:{port:80,pages:{'/':'A page on the internet\n'}}}}},
    open: 'gate',
    h: 280,
    cap: 'gate',
    goals: [
    { t: 'Customers see the shop', f: function (n, h) { return (h.web('cust', 'http://203.0.113.10/').status === 200); } },
    { t: 'The office reaches the internet and the web server', f: function (n, h) { return (h.web('anna', 'http://198.51.100.50/').status === 200 && h.open('anna', '10.0.20.80', 22)); } },
    { t: 'The web server doesn\'t reach the office', f: function (n, h) { return (!h.open('web', '10.0.10.20', 8080) && !h.open('web', '10.0.10.20', 445) && !h.ping('web', '10.0.10.10')); } },
    { t: 'From outside, only port 80 is open', f: function (n, h) { return (!h.open('cust', '203.0.113.10', 22) && !h.open('cust', '10.0.20.80', 22)); }, keep: true },
    { t: 'The policy is still drop', f: function (n, h) { return (/hook forward[^\n]*policy drop/.test(h.show('gate', 'sudo nft list ruleset'))); }, keep: true }
  ],
    hint: 'Which rule is missing a direction? <code>oifname "lan" accept</code> fits everybody who wants to get into the office.<br>A rule with <code>drop</code> in the middle ends everything that comes after it.<br>Address translation happens before <code>forward</code>. There, the destination is already called 10.0.20.80.',
    solfiles: {
    'gate:/etc/nftables.conf': `flush ruleset

table inet filter {
  chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    icmp type echo-request accept
    iifname "lan" tcp dport 22 accept
  }
  chain forward {
    type filter hook forward priority filter; policy drop;
    ct state established,related accept
    iifname "lan" oifname "wan" counter accept
    iifname "lan" oifname "dmz" ip daddr 10.0.20.80 tcp dport { 22, 80 } counter accept
    iifname "wan" oifname "dmz" ip daddr 10.0.20.80 tcp dport 80 counter accept
    counter log prefix "blocked: " drop
  }
}

table ip nat {
  chain prerouting {
    type nat hook prerouting priority dstnat;
    iifname "wan" tcp dport 80 dnat to 10.0.20.80
  }
  chain postrouting {
    type nat hook postrouting priority srcnat;
    oifname "wan" masquerade
  }
}
`
  },
    solution: `@cust
curl -m 4 http://203.0.113.10/
@gate
sudo nft -a list ruleset
tail -n 3 /var/log/kern.log
@write gate:/etc/nftables.conf
@gate
sudo nft -c -f /etc/nftables.conf
sudo nft -f /etc/nftables.conf
@cust
curl http://203.0.113.10/
@web
curl -m 3 http://10.0.10.20:8080/
@anna
curl http://198.51.100.50/`
  }
});
