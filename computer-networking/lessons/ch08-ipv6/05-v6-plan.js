window.LESSONS.push({
  id: 'v6-plan',
  title: 'Planning IPv6',
  summary: 'Prefix sizes, one subnet for each VLAN, and a simple plan.',
  sections: [
    {
      heading: 'Think in networks, not in addresses',
      html: `
<p>With IPv4, you count devices. With IPv6, you count <b>networks</b>, because every network gets a /64, whether three or three thousand devices are in it. There is no reason to save: a /64 has 18 quintillion addresses.</p>
<p>What you receive from your provider:</p>
<div class="tbl"><table><tr><th>Prefix</th><th>Networks of /64</th><th>Typical for</th></tr><tr><td>/64</td><td>1</td><td>A phone, a cheap home line. Too little for a second network</td></tr><tr><td>/60</td><td>16</td><td>Home</td></tr><tr><td>/56</td><td>256</td><td>Home and small office</td></tr><tr><td>/48</td><td>65,536</td><td>A company, for each place</td></tr><tr><td>/32</td><td>65,536 times /48</td><td>A provider</td></tr></table></div>
<p>Every hex digit is four bits. If you cut only at whole digits, you can read the plan without calculating: /48, /52, /56, /60, /64.</p>
`
    },
    {
      heading: 'A plan that explains itself',
      html: `
<p>Birch & Co. has received <code>2001:db8:b1c::/48</code>. The fourth group is free for its own plan. A good habit is to use the VLAN number, exactly as it is written:</p>
<div class="tbl"><table><tr><th>VLAN</th><th>Network</th></tr><tr><td>10 Office</td><td>2001:db8:b1c:<b>10</b>::/64</td></tr><tr><td>20 Workshop</td><td>2001:db8:b1c:<b>20</b>::/64</td></tr><tr><td>90 Guests</td><td>2001:db8:b1c:<b>90</b>::/64</td></tr></table></div>
<p>Yes, hex 10 is really 16. That doesn't matter here. It is easy to read, and that is worth more.</p>
<p>If there are several buildings, the first digit can be the building: <code>1010</code> for the office in building 1, <code>2010</code> for the one in building 2. Then all of building 1 is <code>2001:db8:b1c:1000::/52</code>: one route for everything.</p>
`,
      tip: 'On a link between two routers, many people use a /127, so that nobody can fill the neighbour table with questions about addresses that don\'t exist. But reserve a whole /64 for it in your plan.'
    }
  ],
  exercises: [
    {
      id: 'v6-plan-1',
      title: 'One /64 for each VLAN',
      instructions: `<p>The switch and the trunk are ready. Set up the two subinterfaces on R1 so that both networks get IPv6:</p>
<ul><li><code>g0/0.10</code>: <code>2001:db8:b1c:10::1/64</code></li><li><code>g0/0.20</code>: <code>2001:db8:b1c:20::1/64</code></li></ul>
<p>Anna and Ben are on automatic and should reach each other over IPv6.</p>`,
      kind: 'net',
      net: `laptop anna 12,20 auto6=yes label="Anna, VLAN 10"
pc ben 12,80 auto6=yes label="Ben, VLAN 20"
switch sw1 48,50 host=SW1
router r1 84,50 host=R1
anna -- sw1:g0/1
ben -- sw1:g0/2
sw1:g0/8 -- r1:g0/0
config sw1
vlan 10
vlan 20
interface g0/1
 switchport mode access
 switchport access vlan 10
interface g0/2
 switchport mode access
 switchport access vlan 20
interface g0/8
 switchport mode trunk
end
config r1
interface g0/0
 no shutdown
interface g0/0.10
 encapsulation dot1q 10
 ip address 192.168.10.1 255.255.255.0
interface g0/0.20
 encapsulation dot1q 20
 ip address 192.168.20.1 255.255.255.0
end`,
      open: 'r1',
      h: 270,
      capture: false,
      goals: [
      { t: 'Anna is in the network 10', f: function (n, h) { return (/2001:db8:b1c:10:/.test(h.show('anna', 'ip addr'))); } },
      { t: 'Ben is in the network 20', f: function (n, h) { return (/2001:db8:b1c:20:/.test(h.show('ben', 'ip addr'))); } },
      { t: 'Anna reaches Ben\'s gateway and Ben reaches Anna\'s', f: function (n, h) { return (h.ping('anna', '2001:db8:b1c:20::1') && h.ping('ben', '2001:db8:b1c:10::1')); } }
    ],
      hint: 'Without <code>ipv6 unicast-routing</code>, the router announces nothing.',
      solution: `@r1
configure terminal
ipv6 unicast-routing
interface g0/0.10
ipv6 address 2001:db8:b1c:10::1/64
interface g0/0.20
ipv6 address 2001:db8:b1c:20::1/64
end
@wait 15`
    },
    {
      id: 'v6-plan-2',
      title: 'Enough for the home?',
      instructions: `<p>A family has a home network, a guest Wi-Fi and a network for smart devices. The provider gives them a single /64. What is the problem?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, they simply split it into three /66 networks', why: 'Then SLAAC doesn\'t work any more, because it needs 64 bits for the device part.' },
      { text: 'There aren\'t enough addresses', why: 'There are 18 quintillion.' },
      { text: 'They can only give IPv6 to one of the three networks', why: 'Every network needs its own /64. They should ask for a /56.' },
      { text: 'A /64 can\'t be used on the internet', why: 'It can.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How large is a normal IPv6 network for devices?', options: ['/64', '/24', '/48', '/128'], answer: 0, explain: 'SLAAC needs 64 bits for the device part.' },
    { q: 'How many /64 networks are in a /56?', options: ['8', '64', '256', '65,536'], answer: 2, explain: '8 bits lie between 56 and 64. 2 to the power of 8 is 256.' },
    { q: 'Why do people like to cut at multiples of four bits?', options: ['Routers can\'t do anything else', 'Because one hex digit is four bits, so the plan can be read directly', 'Because it saves addresses', 'Because of the MAC address'], answer: 1, explain: '/48, /52, /56, /60 and /64 end exactly between two digits.' }
  ],
  project:
  {
    id: 'v6-plan-p',
    title: 'The plan for two places',
    instructions: `<p>Birch & Co. opens a second workshop in the next town. Both places are to use the prefix <code>2001:db8:b1c::/48</code>. In each place there are the VLANs office (10), workshop (20), cameras (30), guests (90) and management (99). Design a plan for the fourth group, so that each place can be described with a single route, and there is room for more places. Also note the addresses of routers and servers.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The rule for the fourth group', placeholder: 'The first digit is ...', rows: 4 }, { label: 'The networks', placeholder: 'Place 1, office: ...', rows: 4 }, { label: 'One route for each place', placeholder: '...', rows: 4 }, { label: 'Fixed addresses', placeholder: 'The router always has ...', rows: 4 }],
    checklist: ['Every network is a /64', 'One prefix covers a whole place', 'Router and server addresses follow a rule'],
    model: `<p><b>Rule:</b> the first digit of the fourth group is the place, the second is free for later, the last two are the VLAN number as written.</p>
<div class="tbl"><table><tr><th>Network</th><th>Place 1</th><th>Place 2</th></tr><tr><td>Office</td><td>2001:db8:b1c:1010::/64</td><td>2001:db8:b1c:2010::/64</td></tr><tr><td>Workshop</td><td>2001:db8:b1c:1020::/64</td><td>2001:db8:b1c:2020::/64</td></tr><tr><td>Cameras</td><td>2001:db8:b1c:1030::/64</td><td>2001:db8:b1c:2030::/64</td></tr><tr><td>Guests</td><td>2001:db8:b1c:1090::/64</td><td>2001:db8:b1c:2090::/64</td></tr><tr><td>Management</td><td>2001:db8:b1c:1099::/64</td><td>2001:db8:b1c:2099::/64</td></tr></table></div>
<p><b>Routes:</b> place 1 is 2001:db8:b1c:1000::/52, place 2 is 2001:db8:b1c:2000::/52. There is room for 16 places.</p>
<p><b>Fixed addresses:</b> the router is always ::1, and its link-local address is fe80::1. Servers get the same last number as in IPv4, for example ::80. Everything else uses SLAAC.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
