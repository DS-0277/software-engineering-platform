window.LESSONS.push({
  id: 'capture-detective',
  title: 'Capture detective',
  summary: 'Five short captures, five questions about what happened.',
  sections: [
    {
      heading: 'How to read a capture you know nothing about',
      html: `
<p>Don't read it from top to bottom like a novel. Ask in this order:</p>
<ol><li><b>Who talks to whom?</b> Look at the addresses in the list.</li><li><b>What is missing?</b> A question without an answer is the strongest clue. No ARP answer, no SYN-ACK, no DNS answer.</li><li><b>Who said no?</b> A TCP packet with <b>RST</b> means that somebody refused or broke off. An ICMP message such as "destination unreachable" even names the reason.</li><li><b>How long did it take?</b> Compare the times of a question and its answer.</li></ol>
`
    },
    {
      heading: 'Silence, refusal, answer',
      html: `
<p>Every connection attempt ends in one of three ways, and each leaves a clear trace:</p>
<div class="tbl"><table><tr><th>What you see</th><th>What it means</th><th>Where to look</th></tr><tr><td>SYN, SYN-ACK, ACK</td><td>The connection works</td><td>At the program above it</td></tr><tr><td>SYN, then RST</td><td>The computer is there, but nobody listens on this port</td><td>Is the service running? Right port?</td></tr><tr><td>SYN, SYN, SYN, and silence</td><td>Somebody swallows the packets, or nobody is there</td><td>Firewall, route, wrong address</td></tr></table></div>
`,
      tip: 'Copy the time of the first strange packet and note it. When you ask a colleague to look at a server log, the exact time saves an hour.'
    }
  ],
  exercises: [
    {
      id: 'capture-detective-1',
      title: 'Case 1: the page that never opens',
      instructions: `<p>Anna opens the price list and gets an error at once. Find out why.</p>`,
      kind: 'net',
      net: `pc anna 18,50 ip=192.168.1.10/24
plain sw 50,50 label=Switch
server web 82,50 ip=192.168.1.80/24 label="Web server"
anna -- sw
web -- sw`,
      more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }},
      open: 'anna',
      h: 210,
      cap: 'anna',
      keep: true,
      play: `@anna
curl http://192.168.1.80:8080/prices`,
      ask: [
      { q: 'What does the server answer to Anna\'s first TCP packet?', options: [['RST', 'A clear no: the computer is there, but nothing listens on this port.'], ['Nothing', 'There is an answer, right after the SYN.'], ['SYN, ACK', 'That would be a yes.']], answer: 0 },
      { q: 'What is the cause?', options: [['The server is switched off', 'Then nobody could answer, not even with a no.'], ['Anna used port 8080, but the web server listens on port 80', 'The destination port in the first packet shows it.'], ['The cable of the server is broken', 'Then there would be no answer at all.']], answer: 1 }
    ],
      hint: 'Look at the TCP packets. The column "What" shows the ports and the flags.'
    },
    {
      id: 'capture-detective-2',
      title: 'Case 2: silence',
      instructions: `<p>Ben can't print. The printer has the address <code>192.168.1.30</code>, says a note on the wall.</p>`,
      kind: 'net',
      net: `pc ben 18,50 ip=192.168.1.11/24
plain sw 50,50 label=Switch
printer prn 82,50 ip=192.168.1.31/24 label=Printer
ben -- sw
prn -- sw`,
      open: 'ben',
      h: 210,
      cap: '*',
      keep: true,
      play: `@ben
ping -c 2 192.168.1.30`,
      ask: [
      { q: 'Which question is asked again and again without an answer?', options: [['"Is port 9100 open?"', 'It never came that far.'], ['"What is the IP address of the printer?"', 'That would be DNS. There is none here.'], ['"Who has 192.168.1.30?"', 'ARP asks for the MAC address, and nobody feels addressed.']], answer: 2 },
      { q: 'What does it prove?', options: [['Ben\'s cable is broken', 'His questions reach the other ports of the switch.'], ['The printer is out of paper', 'The network can\'t tell you that.'], ['No device in this network uses the address 192.168.1.30 at the moment', 'Look at the map: the printer has another address now. The note is out of date.']], answer: 2 }
    ],
      hint: 'Look at the protocol ARP. The question goes to everybody.'
    },
    {
      id: 'capture-detective-3',
      title: 'Case 3: the slow start',
      instructions: `<p>Lena says: "The page opens, but every time I wait for ages before anything happens."</p>`,
      kind: 'net',
      net: `laptop lena 12,50 ip=192.168.1.12/24 dns=192.168.1.52,192.168.1.53
plain sw 44,50 label=Switch
server web 82,18 ip=192.168.1.80/24 label="Web server"
server dns1 82,82 ip=192.168.1.53/24 label="DNS server"
lena -- sw
web -- sw
dns1 -- sw`,
      more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }, dns1: { serve: { dns: { zones: { 'birch.example': '@ SOA dns1 admin 1 3600 600 86400 300\n@ NS dns1\ndns1 A 192.168.1.53\nwww A 192.168.1.80\n' } } } }},
      open: 'lena',
      h: 240,
      cap: 'lena',
      keep: true,
      play: `@lena
curl http://www.birch.example/`,
      ask: [
      { q: 'Where does the time go?', options: [['The TCP connection opens slowly', 'SYN and SYN-ACK follow each other at once.'], ['Before the first DNS answer', 'Her computer asks for <code>192.168.1.52</code> first, gets nothing, waits, and only then asks the second server.'], ['The web server needs long for its answer', 'Compare the times of GET and 200 OK: a few milliseconds.']], answer: 1 },
      { q: 'What do you repair?', options: [['The switch gets replaced', 'It delivers everything it can.'], ['The web server gets more memory', 'It is not slow.'], ['The DNS server list on Lena\'s laptop: 192.168.1.52 doesn\'t exist', 'The first entry is wrong or that server is gone.']], answer: 2 }
    ],
      hint: 'Look at the jumps in the column "Time".'
    },
    {
      id: 'capture-detective-4',
      title: 'Case 4: the wrong neighbour',
      instructions: `<p>Since this morning, the shop's web page sometimes shows "Welcome to your new camera". The web server has the address <code>192.168.1.80</code>.</p>`,
      kind: 'net',
      net: `pc anna 14,50 ip=192.168.1.10/24
plain sw 46,50 label=Switch
server web 84,18 ip=192.168.1.80/24 label="Web server"
camera cam 84,82 ip=192.168.1.80/24 label="New camera"
anna -- sw
web -- sw
cam -- sw`,
      more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }, cam: { serve: { http: { '/': 'Welcome to your new camera\n' } } }},
      open: 'anna',
      h: 240,
      cap: 'anna',
      keep: true,
      play: `@anna
curl http://192.168.1.80/`,
      goals: [
      { t: 'You looked at the ARP packets', f: function (n, h) { return (h.opened('arp') || h.filtered(/arp/)); } }
    ],
      ask: [
      { q: 'How many devices answer the question "Who has 192.168.1.80?"', options: [['None', 'Then the page would not open at all.'], ['One', 'Filter with <code>arp</code> and count again.'], ['Two, with different MAC addresses', 'Two devices claim the same IP address.']], answer: 2 },
      { q: 'What is this fault called?', options: [['A duplicate IP address', 'Whoever answers last or first wins, so it changes from time to time.'], ['A DNS error', 'No name was used.'], ['A routing loop', 'There is no router here.']], answer: 0 }
    ],
      hint: 'Filter with <code>arp</code> and look at the answers.'
    }
  ],
  quiz: [
    { q: 'A capture shows SYN, and one millisecond later RST from the same address. What do you know?', options: ['The computer is switched off', 'The computer is there, but nothing listens on that port', 'A firewall swallows the packets silently', 'The name could not be found'], answer: 1, explain: 'A refusal is an answer. Silence would point to a firewall, a missing route or a dead machine.' },
    { q: 'You see three DNS questions to 10.0.0.2 with 5 seconds between them, and then one question to 10.0.0.3 with an answer. What is wrong?', options: ['The first DNS server doesn\'t answer', 'The second DNS server is too fast', 'The web server is overloaded', 'Nothing, that is how DNS works'], answer: 0, explain: 'The computer waits for the first server, tries again, and only then takes the second. The user feels this as "slow".' },
    { q: 'Which clue shows a duplicate IP address?', options: ['Two DNS answers', 'A TTL of 1', 'Two ARP answers with different MAC addresses for one IP address', 'A SYN without an answer'], answer: 2, explain: 'Two devices believe that the address is theirs.' }
  ],
  project:
  {
    id: 'capture-detective-p',
    title: 'Case 5: your own report',
    instructions: `<p>The last case is yours alone. The accounting program on Anna's computer talks to the server <code>10.0.50.20</code>, and since yesterday it can't connect any more. The capture was made on Anna's computer.</p>
<p>Answer the questions, and say to yourself which packet proves each answer.</p>`,
    kind: 'net',
    net: `pc anna 8,50 ip=192.168.1.10/24 gw=192.168.1.1
router r1 38,50 host=R1
router r2 66,50 host=R2
server acc 92,50 ip=10.0.50.20/24 gw=10.0.50.1 label=Accounting
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r2:g0/0 -- acc
config r1
 interface g0/0
  ip address 192.168.1.1 255.255.255.0
  no shutdown
 interface g0/1
  ip address 10.0.0.1 255.255.255.252
  no shutdown
 ip route 10.0.50.0 255.255.255.0 10.0.0.2
end
config r2
 interface g0/0
  ip address 10.0.50.1 255.255.255.0
  no shutdown
 interface g0/1
  ip address 10.0.0.2 255.255.255.252
  ip access-group OFFICE in
  no shutdown
 ip route 192.168.1.0 255.255.255.0 10.0.0.1
 ip access-list extended OFFICE
  permit icmp any any
  permit tcp any any eq 443
end`,
    more: {acc: { serve: { http: { pages: { '/': 'Accounts\n' }, port: 8080 } } }},
    open: 'anna',
    h: 220,
    cap: 'anna',
    keep: true,
    play: `@anna
ping -c 2 10.0.50.20
nc -vz -w 3 10.0.50.20 8080`,
    ask: [
    { q: 'Is the server reachable at all?', options: [['That can\'t be seen from a capture', 'It can: an answer proves that the way there and back works.'], ['Yes, it answers the ping', 'Two echo replies come from 10.0.50.20. So address, cables and routes are fine.'], ['No, nothing comes back', 'Look at the ICMP packets at the start.']], answer: 1 },
    { q: 'What happens to the TCP packets to port 8080?', options: [['The server refuses them with RST', 'There is no RST from the server.'], ['A router throws them away and says so', 'The ICMP message "Packet filtered" comes from 10.0.0.2, which is R2.'], ['They arrive, but the program is slow', 'No SYN-ACK ever comes back.']], answer: 1 },
    { q: 'Whom do you call?', options: [['Whoever looks after the firewall rules on R2', 'They changed yesterday. Port 8080 has to be allowed.'], ['The electrician', 'The ping proves that all cables work.'], ['The maker of the accounting program', 'The packets don\'t even reach it.']], answer: 0 }
  ],
    hint: 'ICMP errors carry the first bytes of the packet that caused them. Open one.'
  }
});
