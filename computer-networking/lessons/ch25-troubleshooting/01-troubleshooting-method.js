window.LESSONS.push({
  id: 'troubleshooting-method',
  title: 'A method that works',
  summary: 'Finding a fault is a skill, not a gift. Four rules that work in every network.',
  sections: [
    {
      heading: '"Have you tried restarting it?"',
      html: `
<p>It is Monday, 8:10. Nobody in the harbour shop reaches the till server. Tom restarts the router. Then the switch. Then he changes a cable, a setting and an address, all at once. At 9:30 it works again, and nobody knows why. On Tuesday it is broken again.</p>
<p>A network is a row of stations, one behind the other. That is an advantage: at every station, you can ask "did it get this far?" Whoever asks in a clever order needs four questions where others need forty.</p>
`
    },
    {
      heading: 'First of all: what exactly is broken?',
      html: `
<p>Most of the time is lost because somebody looks for the wrong fault. Before you touch anything, ask:</p>
<ul><li><b>Who</b> has the problem: one, a room, everybody? One person: look at their device. Everybody: look at what they have in common.</li><li><b>What</b> doesn't work, and what does? "The internet is down" often means "one web page doesn't open".</li><li><b>Since when</b>, and what was changed at that time? Most faults come right after a change. Not always one of yours: an update, a cleaner, a builder with a drill.</li><li><b>Can I see it myself?</b> If you can't repeat it, you can't prove later that it is repaired.</li></ul>
`
    },
    {
      heading: 'Three ways to search',
      html: `
<p><b>From the bottom up</b>: cable, light, link, address, gateway, name, program. Good if nothing works at all.</p>
<p><b>From the top down</b>: does the page open? The name? The port? Good if only one program complains.</p>
<p><b>Halve the way</b>: test in the middle. If it works up to there, the fault is behind it, and half of all stations are out of the game. Test in the middle of what's left, and so on. With 16 stations you need at most 4 tests.</p>
`
    },
    {
      heading: 'Change one thing, and look',
      html: `
<ul><li><b>One change at a time.</b> If you change three things and it works, you don't know which one it was. Two of them may be the next fault.</li><li><b>If it didn't help, take it back.</b> Otherwise, in the evening, you have the first fault and seven new ones.</li><li><b>Write down</b> what you did and what you saw, with the time. That helps you, and the person you call at 11 pm.</li><li><b>The proof is the test from the beginning.</b> Not "the light is green", but "Lena can open the till".</li></ul>
`,
      tip: 'Believe what you measure, not what you are told, and least of all what you assume. The sentence "that can\'t be it, I configured that myself" has cost more hours than any virus.'
    }
  ],
  exercises: [
    {
      id: 'troubleshooting-method-1',
      title: 'Halve the way',
      instructions: `<p>Anna can't reach the shop, <code>10.4.0.80</code>. Four routers lie in between. Find the fault with as few tests as possible: the first test should go to the middle.</p>
<p>The addresses on the way: r1 <code>10.1.0.1</code>, r2 <code>10.9.1.2</code>, r3 <code>10.9.3.2</code>, r4 <code>10.9.4.2</code>.</p>`,
      kind: 'net',
      net: `laptop anna 6,40 ip=10.1.0.100/24 gw=10.1.0.1 os=linux label="Anna"
router r1 24,40 g0/0=10.1.0.1/24 g0/1=10.9.1.1/30 label="r1"
router r2 42,40 g0/0=10.9.1.2/30 g0/1=10.9.3.1/30 label="r2"
router r3 60,40 g0/0=10.9.3.2/30 g0/1=10.9.4.1/30 label="r3"
router r4 78,40 g0/0=10.9.4.2/30 g0/1=10.4.0.1/24 label="r4"
server web 95,40 ip=10.4.0.80/24 gw=10.4.0.1 label="Shop"
anna -- r1:g0/0
r1:g0/1 -- r2:g0/0 ms=2
r2:g0/1 -- r3:g0/0 ms=2
r3:g0/1 -- r4:g0/0 ms=2
r4:g0/1 -- web
config r1
 ip route 0.0.0.0 0.0.0.0 10.9.1.2
end
config r2
 ip route 10.1.0.0 255.255.255.0 10.9.1.1
 ip route 0.0.0.0 0.0.0.0 10.9.3.2
end
config r3
 ip route 0.0.0.0 0.0.0.0 10.9.4.2
 ip route 10.1.0.0 255.255.0.0 10.9.4.2
end
config r4
 ip route 0.0.0.0 0.0.0.0 10.9.4.1
end`,
      open: 'anna',
      h: 200,
      cap: 'anna',
      goals: [
      { t: 'Your first test went to the middle: r2 or r3', f: function (n, h) { return ((function (L) { return !!L.length && /ping.* 10\.9\.(1|3)\.2\s*$/.test(L[0].line); })((n.lines || []).filter(function (l) { return !l.before && l.dev === 'anna' && /^(ping|traceroute|mtr|curl|nc)\b/.test(l.line); }))); } },
      { t: 'Anna reaches the shop', f: function (n, h) { return (h.ping('anna', '10.4.0.80')); } },
      { t: 'You changed only the router with the fault', f: function (n, h) { return (/ip route 0\.0\.0\.0 0\.0\.0\.0 10\.9\.3\.2/.test(h.config('r2')) && /ip route 0\.0\.0\.0 0\.0\.0\.0 10\.9\.4\.1/.test(h.config('r4'))); }, keep: true }
    ],
      ask: [
      { q: 'r2 answered, r3 didn\'t. But the ping reached r3! What was wrong?', options: [['Anna\'s gateway', 'Then r2 wouldn\'t have answered either.'], ['The cable between r2 and r3', 'Then r3 couldn\'t have got the packet at all.'], ['r3 sent its answer the wrong way', 'Every test needs a way there and a way back. r3 sends everything for 10.1.0.0 on to r4, which sends it back again.']], answer: 2 }
    ],
      hint: 'Look at the router that doesn\'t answer: <code>show ip route 10.1.0.100</code>. Where does it send its answers?',
      solution: `@anna
ping -c 2 10.9.1.2
ping -c 2 10.9.3.2
@r3
show ip route static
configure terminal
no ip route 10.1.0.0 255.255.0.0 10.9.4.2
ip route 10.1.0.0 255.255.0.0 10.9.3.1
end
write
@anna
ping -c 2 10.4.0.80`
    },
    {
      id: 'troubleshooting-method-2',
      title: 'Which way of searching?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['From the bottom up', 'From the top down', 'Halve the way'],
      items: [
      { text: 'A computer has no network at all, and there isn\'t a light at its port', bucket: 'From the bottom up', why: 'Start with the cable.' },
      { text: 'After moving house, nothing works', bucket: 'From the bottom up', why: 'Everything was pulled out. So look at everything, starting with the plug.' },
      { text: 'Everything works, only the accounting program says "server not found"', bucket: 'From the top down', why: 'The network carries everything else. Look at the name and the port.' },
      { text: 'One web page shows an error, all others are fine', bucket: 'From the top down', why: 'Everything below is evidently fine.' },
      { text: 'Between the office and the harbour there are nine devices, and nothing arrives', bucket: 'Halve the way', why: 'A long row: test in the middle.' },
      { text: 'The tunnel, two firewalls and a proxy lie on the way, and one of them blocks', bucket: 'Halve the way', why: 'Look in the middle whether the packet still gets past.' }
    ]
    },
    {
      id: 'troubleshooting-method-3',
      title: 'Repair without new faults',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Repeat the fault yourself', 'Write down what works and what doesn\'t', 'Find the station where it stops', 'Change one thing', 'Repeat the test from the beginning', 'Write down what it was']
    }
  ],
  quiz: [
    { q: 'On the way there are 16 stations, and one of them is broken. How many tests do you need at most if you always halve?', options: ['16', '8', '4', '1'], answer: 2, explain: '16, 8, 4, 2, 1: after four tests, only one is left.' },
    { q: 'You have changed something, and it didn\'t help. What now?', options: ['Leave it, it does no harm', 'Take it back, then try the next thing', 'Change more at the same time', 'Restart everything'], answer: 1, explain: 'Otherwise new faults pile up, and in the end nobody knows the state.' },
    { q: 'Only one person in the room has no network. What does that tell you?', options: ['Look at their device, their cable and their port first', 'The router is broken', 'The internet provider has a fault', 'The DNS server is down'], answer: 0, explain: 'What everybody shares evidently works.' },
    { q: 'When is a fault repaired?', options: ['When the light is green', 'When you have changed something', 'When the test that failed at the beginning works now', 'When nobody calls any more'], answer: 2, explain: 'And when you know why it works again.' }
  ],
  project:
  {
    id: 'troubleshooting-method-p',
    title: 'Two at once',
    instructions: `<p>"Since the weekend, Ben can't get to the shop any more." On Saturday, the painters were here. On Sunday, Tom "tidied up a bit".</p>
<p>There are <b>two</b> faults. That is why nothing seems to help if you only repair one of them. Work from the bottom up, change one thing at a time, and look at each step whether you got further.</p>`,
    kind: 'net',
    net: `laptop ben 8,45 ip=10.1.0.101/24 gw=10.1.0.1 os=linux label="Ben"
laptop anna 24,82 ip=10.1.0.100/24 gw=10.1.0.1 os=linux label="Anna"
switch sw1 34,40 label="sw1"
router r1 58,40 g0/0=10.1.0.1/24 g0/1=10.4.0.1/24 label="r1"
server web 88,40 ip=10.4.0.80/24 gw=10.4.0.1 label="Shop"
ben -- sw1:g0/1
anna -- sw1:g0/2
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- web
config sw1
 interface g0/1
  description Ben
  switchport mode access
  shutdown
 interface g0/2
  description Anna
end
config r1
 ip access-list extended TIDY
  deny ip host 10.1.0.101 any
  permit ip any any
 interface g0/0
  ip access-group TIDY in
end`,
    more: {web:{serve:{http:{'/':'<h1>Birch and Co.</h1>\n'}}}},
    open: 'ben',
    h: 240,
    cap: 'r1',
    tools: {"cable":true},
    goals: [
    { t: 'Ben\'s port is on again', f: function (n, h) { return (/Gi0\/1 .* connected/.test(h.show('sw1', 'show interfaces status'))); } },
    { t: 'Ben reaches his gateway and the shop', f: function (n, h) { return (h.ping('ben', '10.1.0.1') && h.web('ben', 'http://10.4.0.80/').status === 200); } },
    { t: 'Anna still reaches the shop', f: function (n, h) { return (h.web('anna', 'http://10.4.0.80/').status === 200); }, keep: true }
  ],
    hint: 'First the light at Ben\'s port, on sw1: <code>show interfaces status</code>. Then the gateway. If it answers "Packet filtered", ask r1: <code>show ip access-lists</code>.',
    solution: `@ben
ip link show eth0
@sw1
show interfaces status
configure terminal
interface g0/1
no shutdown
end
write
@wait 35
@ben
ping -c 2 10.1.0.1
@r1
show ip access-lists
configure terminal
ip access-list extended TIDY
no deny ip host 10.1.0.101 any
end
write
@ben
ping -c 2 10.1.0.1
curl http://10.4.0.80/`
  }
});
