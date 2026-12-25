window.LESSONS.push({
  id: 'access-lists',
  title: 'Access lists',
  summary: 'Rules on a router: permit this, deny that. The order decides, and at the end stands an invisible "no".',
  sections: [
    {
      heading: 'A list, read from the top',
      html: `
<p>An <b>access list</b> (ACL) is a list of rules on a router. For every packet, the router reads it from the top. The <b>first rule that fits decides</b>, the rest isn't read any more. If no rule fits, the packet is thrown away: at the end of every list stands an invisible <code>deny any</code>.</p>
`
    },
    {
      heading: 'Two kinds',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Numbers</th><th>Looks at</th><th>Where to put it</th></tr><tr><td>Standard</td><td>1 to 99</td><td>Only the sender</td><td>Close to the destination</td></tr><tr><td>Extended</td><td>100 to 199</td><td>Protocol, sender, destination, ports</td><td>Close to the sender</td></tr></table></div>
<p>A standard list close to the sender would cut that sender off from everything. An extended one knows exactly what it's about, so it can stop the packet right at the start, before it uses up lines. Today, people give the lists <b>names</b>, not numbers.</p>
`,
      examples: [
        { caption: 'A named extended list', noRun: true, lang: 'cisco', code: `ip access-list extended WORKSHOP-IN
 remark Workshop: shop page and DNS, nothing else inside
 permit tcp 10.0.20.0 0.0.0.255 host 10.0.30.20 eq 80
 permit udp 10.0.20.0 0.0.0.255 any eq 53
 deny   ip  any 10.0.0.0 0.255.255.255
 permit ip  any any
!
interface GigabitEthernet0/1
 ip access-group WORKSHOP-IN in` }
      ]
    },
    {
      heading: 'Wildcards: the mask upside down',
      html: `
<p><code>0.0.0.255</code> is a <b>wildcard mask</b>. A 0 bit means "must fit", a 1 bit means "doesn't matter". It is the subnet mask turned over: 255.255.255.0 becomes 0.0.0.255, and /26 (255.255.255.192) becomes 0.0.0.63. For a single address, write <code>host 10.0.30.20</code>, for all, <code>any</code>.</p>
`
    },
    {
      heading: 'In or out?',
      html: `
<ul><li><b>in</b>: checked when the packet comes into the router through this port, before the router looks for the way.</li><li><b>out</b>: checked when the packet is about to leave the router through this port.</li></ul>
<p>You always look from the middle of the router. One list per interface, direction and protocol family.</p>
`
    },
    {
      heading: 'The way back',
      html: `
<p>An access list has no memory. If you only permit requests to the outside, the answers get stuck at the next list. For TCP, <code>permit tcp any any established</code> lets packets through that carry an ACK or RST flag. That is only a look at a flag, which anybody can set. A firewall with a memory does it better, and is the topic of the next lesson.</p>
`,
      tip: '<code>show access-lists</code> counts the hits of every rule. A rule that stays without hits for months is either not needed, or stands behind another one that catches everything.'
    }
  ],
  exercises: [
    {
      id: 'access-lists-1',
      title: 'Who gets to the file server?',
      instructions: `<p>Ben's workshop network (10.0.20.0/24) shouldn't reach the servers on 10.0.30.0/24, but Anna's office should. Use a standard list.</p>
<ol><li>On r1: <code>access-list 10 deny 10.0.20.0 0.0.0.255</code></li><li>Put it in front of the servers: <code>interface g0/2</code>, then <code>ip access-group 10 out</code></li><li>Test with <code>ping 10.0.30.30</code> from both laptops. Something is missing.</li></ol>`,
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
end`,
      more: {shop:{serve:{http:{pages:{'/':'Birch shop\n'}},ssh:{users:{tom:'oak7'}},echo:{port:5432}}},
files:{serve:{http:{pages:{'/':'Price list\n'}},echo:{port:445}}},
out:{serve:{http:{pages:{'/':'Outside\n'}}}}},
      open: 'r1',
      h: 290,
      cap: 'r1',
      goals: [
      { t: 'Ben doesn\'t reach the servers', f: function (n, h) { return (!h.ping('ben', '10.0.30.30') && !h.ping('ben', '10.0.30.20')); } },
      { t: 'Anna does', f: function (n, h) { return (h.ping('anna', '10.0.30.30') && h.ping('anna', '10.0.30.20')); }, keep: true },
      { t: 'Ben still gets out to the internet', f: function (n, h) { return (h.ping('ben', '203.0.113.50')); }, keep: true },
      { t: 'You have looked at the counters', f: function (n, h) { return (h.ran('r1', /^(do )?sh\w* (ip )?acc/)); } }
    ],
      ask: [
      { q: 'Why did Anna no longer reach the servers either, with only the one deny rule?', options: [['Behind the last rule stands an invisible deny any', 'A list with only deny rules blocks everything. It needs at least one permit.'], ['The router has to be restarted first', 'Access lists work at once.'], ['Her address was in the rule, too', '10.0.20.0 with 0.0.0.255 only covers the workshop.']], answer: 0 }
    ],
      hint: 'The missing rule: <code>access-list 10 permit any</code>',
      solution: `@r1
enable
configure terminal
access-list 10 deny 10.0.20.0 0.0.0.255
interface g0/2
ip access-group 10 out
end
@anna
ping -c 2 10.0.30.30
@r1
configure terminal
access-list 10 permit any
end
@anna
ping -c 2 10.0.30.30
@ben
ping -c 2 10.0.30.30
@r1
show access-lists`
    },
    {
      id: 'access-lists-2',
      title: 'A packet arrives. What does the router do, with a list set to "in"?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The packet comes into the interface', 'The router reads the list from the top', 'The first rule that fits decides', 'If it was permitted, the router looks for the way', 'The packet leaves through another interface']
    }
  ],
  quiz: [
    { q: 'A list has the rules: 1. <code>permit ip any any</code>, 2. <code>deny tcp any any eq 23</code>. What happens to telnet?', options: ['It is blocked', 'It passes, because the first rule already fits', 'It depends on the direction', 'The router reports an error'], answer: 1, explain: 'The first rule that fits decides. The second one is never read.' },
    { q: 'Which wildcard belongs to the network 192.168.5.0/26?', options: ['255.255.255.192', '0.0.0.255', '0.0.0.63', '0.0.0.192'], answer: 2, explain: '/26 leaves 6 bits for hosts, that is 0 to 63.' },
    { q: 'Where do you put an extended list that forbids one network to use telnet on a distant server?', options: ['Close to the sender', 'Close to the server', 'On every router', 'On the switch of the server'], answer: 0, explain: 'It knows the destination exactly, so it can stop the packet at the start.' },
    { q: 'What does <code>established</code> check?', options: ['Whether the router remembers the connection', 'Whether the user is logged in', 'Whether the connection is encrypted', 'Only whether the ACK or RST flag is set in the TCP header'], answer: 3, explain: 'An attacker can set this flag, too. A stateful firewall really remembers.' }
  ],
  project:
  {
    id: 'access-lists-p',
    title: 'A rule for the workshop',
    instructions: `<p>The workshop now needs a finer rule. Write a named extended list <code>WORKSHOP</code> and put it where Ben's packets enter the router.</p>
<ol><li>The workshop may open the shop page: TCP port 80 on 10.0.30.20.</li><li>It may <b>ping</b> all servers, so that Ben can test.</li><li>Everything else to 10.0.30.0/24 is forbidden, and also everything to the office, 10.0.10.0/24, except answers to connections that the office itself has opened (<code>established</code>).</li><li>The internet stays free.</li></ol>
<p>Ben has a small page of his own that Anna wants to open: <code>http://10.0.20.10/</code>.</p>`,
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
end`,
    more: {shop:{serve:{http:{pages:{'/':'Birch shop\n'}},ssh:{users:{tom:'oak7'}},echo:{port:5432}}},
files:{serve:{http:{pages:{'/':'Price list\n'}},echo:{port:445}}},
ben:{serve:{http:{pages:{'/':'Workshop orders\n'}}}},
out:{serve:{http:{pages:{'/':'Outside\n'}}}}},
    open: 'r1',
    h: 290,
    cap: false,
    goals: [
    { t: 'Ben opens the shop page', f: function (n, h) { return (h.web('ben', 'http://10.0.30.20/').status === 200); }, keep: true },
    { t: 'Ben can ping the file server', f: function (n, h) { return (h.ping('ben', '10.0.30.30')); }, keep: true },
    { t: 'But not reach its files, nor SSH on the shop', f: function (n, h) { return (!h.open('ben', '10.0.30.30', 445) && !h.open('ben', '10.0.30.20', 22) && !h.open('ben', '10.0.30.30', 80)); } },
    { t: 'Anna can open Ben\'s page', f: function (n, h) { return (h.web('anna', 'http://10.0.20.10/').status === 200 && !h.ping('ben', '10.0.10.10')); } },
    { t: 'Ben gets out to the internet', f: function (n, h) { return (h.web('ben', 'http://203.0.113.50/').status === 200); }, keep: true },
    { t: 'It is an extended list, set to "in" at the workshop', f: function (n, h) { return (/interface GigabitEthernet0\/1[^!]*ip access-group \S+ in/.test(h.config('r1')) && /ip access-list extended/.test(h.config('r1'))); } }
  ],
    hint: 'For ping: <code>permit icmp any 10.0.30.0 0.0.0.255</code><br>For Anna: <code>permit tcp any 10.0.10.0 0.0.0.255 established</code>. It has to stand before the deny.<br>Order: the exceptions first, then the two <code>deny ip</code> lines, and at the very end <code>permit ip any any</code>.',
    solution: `@r1
enable
configure terminal
ip access-list extended WORKSHOP
permit tcp 10.0.20.0 0.0.0.255 host 10.0.30.20 eq 80
permit icmp 10.0.20.0 0.0.0.255 10.0.30.0 0.0.0.255
permit tcp 10.0.20.0 0.0.0.255 10.0.10.0 0.0.0.255 established
deny ip any 10.0.30.0 0.0.0.255
deny ip any 10.0.10.0 0.0.0.255
permit ip any any
interface g0/1
ip access-group WORKSHOP in
end
@ben
curl http://10.0.30.20/
curl http://203.0.113.50/
@anna
curl http://10.0.20.10/
@r1
show access-lists`
  }
});
