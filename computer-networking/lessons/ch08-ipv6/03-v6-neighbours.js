window.LESSONS.push({
  id: 'v6-neighbours',
  title: 'Neighbours without ARP',
  summary: 'Neighbour Discovery and router advertisements.',
  sections: [
    {
      heading: 'Five messages instead of ARP',
      html: `
<p>IPv6 has no ARP. The job is done by <b>Neighbour Discovery</b> (NDP), five kinds of ICMPv6 message:</p>
<div class="tbl"><table><tr><th>Message</th><th>Says</th><th>Similar to</th></tr><tr><td>Neighbour solicitation (NS)</td><td>Who has this address?</td><td>ARP question</td></tr><tr><td>Neighbour advertisement (NA)</td><td>I have it, here is my MAC address</td><td>ARP answer</td></tr><tr><td>Router solicitation (RS)</td><td>Is there a router here?</td><td></td></tr><tr><td>Router advertisement (RA)</td><td>I am a router, and this is the prefix</td><td>a little like DHCP</td></tr><tr><td>Redirect</td><td>There is a better way</td><td></td></tr></table></div>
<p>The question doesn't go to everybody as with ARP. It goes to a small multicast group that is formed from the <b>last 24 bits</b> of the address. For <code>2001:db8::20</code>, that is <code>ff02::1:ff00:20</code>. Usually exactly one device is in this group. The others don't even notice.</p>
`
    },
    {
      heading: 'Asked first, then used',
      html: `
<p>Before a device uses an address, it asks for it itself: "Does anybody have this already?" If somebody answers, it doesn't take the address. This is called <b>duplicate address detection</b> (DAD). In Linux, such an address is marked with <code>dadfailed</code>.</p>
`,
      tip: 'That is why a firewall must never block ICMPv6 completely. Without NS and NA, no device finds its neighbour, and nothing works at all.'
    }
  ],
  exercises: [
    {
      id: 'v6-neighbours-1',
      title: 'Read the question',
      instructions: `<p>Ping Ben from Anna's laptop with IPv6. Then find the neighbour solicitation in the packet list and open it. To which address does the question go?</p>`,
      kind: 'net',
      net: `laptop anna 14,50 ip6=2001:db8::10/64
pc ben 86,20 ip6=2001:db8::ab:cd20/64
pc cleo 86,80 ip6=2001:db8::30/64
plain sw 50,50 label=Switch
anna -- sw
ben -- sw
cleo -- sw`,
      open: 'anna',
      h: 260,
      cap: 'anna',
      goals: [
      { t: 'You have pinged Ben', f: function (n, h) { return (h.ran('anna', /ping .*2001:db8::ab:cd20/)); } },
      { t: 'You have opened a neighbour solicitation', f: function (n, h) { return (h.opened('icmpv6.type == 135')); } }
    ],
      ask: [
      { q: 'To which IPv6 address does Anna\'s question go?', options: [['ff02::1:ffab:cd20', 'The prefix ff02::1:ff and the last 24 bits of Ben\'s address.'], ['255.255.255.255', 'There is no broadcast in IPv6.'], ['2001:db8::ab:cd20', 'She doesn\'t know the MAC address yet, so she can\'t send directly to him.'], ['ff02::1', 'That would be everybody. The question goes to a smaller group.']], answer: 0 }
    ],
      solution: `@anna
ping -c 1 2001:db8::ab:cd20`
    },
    {
      id: 'v6-neighbours-2',
      title: 'The address is taken',
      instructions: `<p>Ben's new computer doesn't get a connection over IPv6. Look at his addresses with <code>ip addr</code>: a small word in the line tells you what happened. Give him a free address in the same network, so that Ben and Lena reach each other.</p>`,
      kind: 'net',
      net: `laptop lena 14,20 ip6=2001:db8:0:5::20/64 label=Lena
pc ben 86,50 ip6=2001:db8:0:5::40/64 label=Ben
printer lp 14,80 ip6=2001:db8:0:5::40/64 label=Printer
plain sw 50,50 label=Switch
lena -- sw
lp -- sw
ben -- sw`,
      open: 'ben',
      h: 260,
      capture: false,
      goals: [
      { t: 'You have looked at Ben\'s addresses', f: function (n, h) { return (h.ran('ben', /ip .*a/)); } },
      { t: 'Ben has another address in the same network', f: function (n, h) { return (/2001:db8:0:5::/.test(h.dev('ben').set.ip6) && !['2001:db8:0:5::40/64', '2001:db8:0:5::20/64'].includes(h.dev('ben').set.ip6)); } },
      { t: 'Ben and Lena reach each other', f: function (n, h) { return (h.ping('lena', h.dev('ben').set.ip6.split('/')[0]) && !/dadfailed/.test(h.show('ben', 'ip addr'))); } }
    ],
      hint: '<code>dadfailed</code> means: somebody else has this address. Addresses ::20 and ::40 are in use.',
      solution: `@ben
ip addr
@set ben ip6=2001:db8:0:5::41/64
@wait 10`
    }
  ],
  quiz: [
    { q: 'Which message takes the place of the ARP question?', options: ['Router advertisement', 'Neighbour solicitation', 'Echo request', 'Redirect'], answer: 1, explain: 'And the answer is the neighbour advertisement.' },
    { q: 'Why does the question in IPv6 disturb fewer devices than an ARP broadcast?', options: ['It is shorter', 'It is encrypted', 'It goes to a multicast group that usually has only one member', 'It is sent only once a day'], answer: 2, explain: 'The group is formed from the last 24 bits of the wanted address.' },
    { q: 'An administrator blocks all ICMPv6 "for security". What happens?', options: ['Only ping stops working', 'Nothing, ICMP is optional', 'The network becomes faster', 'Devices no longer find their neighbours and their router'], answer: 3, explain: 'In IPv6, ICMP is part of the foundation.' }
  ],
  project:
  {
    id: 'v6-neighbours-p',
    title: 'Hear the router',
    instructions: `<p>Switch on IPv6 on the router and watch what it tells everybody:</p>
<ol><li>On R1: <code>ipv6 unicast-routing</code>, and on <code>g0/0</code> the address <code>2001:db8:7::1/64</code>.</li><li>Find the <b>router advertisement</b> in the packet list and open it.</li><li>Check that Lena has built herself an address from the new prefix.</li></ol>`,
    kind: 'net',
    net: `laptop lena 18,50 auto6=yes label=Lena
router r1 82,50 host=R1
lena -- r1:g0/0
config r1
interface g0/0
 no shutdown
end`,
    open: 'r1',
    h: 230,
    cap: 'lena',
    goals: [
    { t: 'The router has the address', f: function (n, h) { return (/2001:DB8:7::1/i.test(h.show('r1', 'show ipv6 interface brief'))); } },
    { t: 'You have opened a router advertisement', f: function (n, h) { return (h.opened('icmpv6.type == 134')); } },
    { t: 'Lena has an address from 2001:db8:7::/64', f: function (n, h) { return (/2001:db8:7:/.test(h.show('lena', 'ip addr'))); } },
    { t: 'Lena knows the way out', f: function (n, h) { return (/default via fe80/.test(h.show('lena', 'ip -6 route'))); } }
  ],
    hint: 'The packets come after some seconds. If you miss them, filter with <code>icmpv6</code>.',
    solution: `@r1
configure terminal
ipv6 unicast-routing
interface g0/0
ipv6 address 2001:db8:7::1/64
end
@wait 10
@lena
ip addr
ip -6 route`
  }
});
