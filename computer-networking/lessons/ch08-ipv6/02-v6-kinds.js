window.LESSONS.push({
  id: 'v6-kinds',
  title: 'Kinds of address',
  summary: 'Global, link-local, unique local, multicast and anycast.',
  sections: [
    {
      heading: 'Look at the beginning',
      html: `
<p>As with IPv4, the first digits tell you what kind of address you have in front of you.</p>
`
    },
    {
      heading: 'Always there: link-local',
      html: `
<p>As soon as a network card is switched on, it builds itself an address that begins with <code>fe80::</code>. With it, devices can talk to each other on the same cable or in the same Wi-Fi, before anybody has set up anything. No router passes such packets on.</p>
<p>Every card has one, and all of them begin the same way. So the computer needs to know which card you mean. You write it behind a percent sign: <code>ping fe80::1%eth0</code>. On Windows, a number stands there: <code>fe80::1%12</code>.</p>
<p>The default gateway in IPv6 is usually a link-local address too. Don't be surprised when you see one there.</p>
`
    },
    {
      heading: 'Private addresses, done better',
      html: `
<p>For networks without internet, there are <b>unique local addresses</b>: they begin with <code>fd</code>. The next 40 bits are supposed to be random. If two companies merge later, their networks very probably don't collide. With 192.168.1.0/24, they almost always do.</p>
`,
      tip: '<code>2001:db8::/32</code> is reserved for documentation, like 192.0.2.0/24 in IPv4. That is why it appears in this course everywhere.'
    }
  ],
  exercises: [
    {
      id: 'v6-kinds-1',
      title: 'Who is here?',
      instructions: `<p>Nobody has set up IPv6 in this network, and yet all devices have an address. Work on Lena's laptop:</p>
<ol><li>Show the addresses with <code>ip -6 addr</code>.</li><li>Call everybody on the cable: <code>ping -c 3 ff02::1%eth0</code>. This is the multicast group of all devices.</li><li>Show the neighbours with <code>ip -6 neigh</code>.</li></ol>`,
      kind: 'net',
      net: `laptop lena 14,50 auto6=yes label=Lena
pc ben 86,18 auto6=yes label=Ben
printer lp 86,50 auto6=yes label=Printer
server nas 86,82 auto6=yes label=NAS
plain sw 50,50 label=Switch
lena -- sw
ben -- sw
lp -- sw
nas -- sw`,
      open: 'lena',
      h: 280,
      cap: 'lena',
      goals: [
      { t: 'You have looked at the addresses', f: function (n, h) { return (h.ran('lena', /ip (-6 )?a\w*( |$)|ip -6 -?br/)); } },
      { t: 'You have called everybody', f: function (n, h) { return (h.ran('lena', /ping.*ff02::1%eth0/)); } },
      { t: 'You have looked at the neighbours', f: function (n, h) { return (h.ran('lena', /ip (-6 )?n/)); } }
    ],
      ask: [
      { q: 'What do the addresses of all neighbours have in common?', options: [['They are the same', 'No, the right half is different for every device.'], ['They begin with fe80', 'Link-local, built by each device itself.'], ['They begin with 2001', 'For this, a router would have to hand out a prefix.']], answer: 1 }
    ],
      solution: `@lena
ip -6 addr
ping -c 3 ff02::1%eth0
ip -6 neigh`
    },
    {
      id: 'v6-kinds-2',
      title: 'Which kind is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Global', 'Link-local', 'Unique local', 'Multicast'],
      items: [
      { text: '2a01:4f8:c17::1', bucket: 'Global', why: 'Global addresses begin with 2 or 3.' },
      { text: '2606:4700::6810:84e5', bucket: 'Global', why: 'A public web server.' },
      { text: 'fe80::b1:ff:fe00:1001', bucket: 'Link-local', why: 'Only valid on this cable.' },
      { text: 'fd3a:91c2:77b0:10::5', bucket: 'Unique local', why: 'Private, not on the internet.' },
      { text: 'fd00:abcd::1', bucket: 'Unique local', why: 'Valid, but the 40 bits should have been random.' },
      { text: 'ff02::1', bucket: 'Multicast', why: 'All devices on this cable.' },
      { text: 'ff02::2', bucket: 'Multicast', why: 'All routers on this cable.' }
    ]
    }
  ],
  quiz: [
    { q: 'A computer shows fe80::1c4 as its only IPv6 address. What does that tell you?', options: ['It has a working internet connection over IPv6', 'IPv6 is switched on, but no router has announced a prefix', 'It is the loopback address', 'The address was given out by DHCP'], answer: 1, explain: 'Every card has a link-local address. For more, a router is needed.' },
    { q: 'Which address is meant for private use?', options: ['2001:db8::1', 'ff02::1', 'fd12:3456:789a::1', '::1'], answer: 2, explain: 'Unique local addresses begin with fd.' },
    { q: 'Why do you write %eth0 behind a link-local address?', options: ['It is the password', 'So that the packet is encrypted', 'Because the address is too short', 'Because every network card has the network fe80::, and the computer has to know which one you mean'], answer: 3, explain: 'The prefix alone doesn\'t lead to one certain cable.' }
  ],
  project:
  {
    id: 'v6-kinds-p',
    title: 'Without a router',
    instructions: `<p>Two machines in the workshop should talk to each other over IPv6, but never with the internet. Give both a <b>unique local</b> address from the network <code>fd3a:91c2:77b0:20::/64</code>: the saw gets <code>::11</code>, the drill gets <code>::12</code>. Then ping the drill from the saw, once with this address and once with its link-local address. You can look up the link-local address with <code>ip -6 addr</code> on the drill.</p>`,
    kind: 'net',
    net: `machine saw 20,50 auto6=yes label=Saw
machine drill 80,50 auto6=yes label=Drill
saw -- drill`,
    open: 'saw',
    h: 230,
    capture: false,
    tab: 'settings',
    goals: [
    { t: 'The saw has its address', f: function (n, h) { return (/fd3a:91c2:77b0:20::11\/64/.test(h.show('saw', 'ip addr'))); } },
    { t: 'The drill has its address', f: function (n, h) { return (/fd3a:91c2:77b0:20::12\/64/.test(h.show('drill', 'ip addr'))); } },
    { t: 'You have pinged the unique local address', f: function (n, h) { return (h.ran('saw', /ping .*fd3a:91c2:77b0:20::12/) && h.ping('saw', 'fd3a:91c2:77b0:20::12')); } },
    { t: 'You have pinged the link-local address', f: function (n, h) { return (h.ran('saw', /ping .*fe80::\S+%eth0/) && h.saw('saw', /from fe80/)); } }
  ],
    hint: 'Don\'t forget <code>%eth0</code> behind the link-local address.',
    solution: `@set saw ip6=fd3a:91c2:77b0:20::11/64
@set drill ip6=fd3a:91c2:77b0:20::12/64
@wait 5
@drill
ip -6 addr
@saw
ping -c 2 fd3a:91c2:77b0:20::12
ping -c 2 fe80::b1:ff:fe00:2001%eth0`
  }
});
