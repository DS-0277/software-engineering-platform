window.LESSONS.push({
  id: 'quic-migration',
  title: 'Changing networks mid-call',
  summary: 'Out of the door, from Wi-Fi to mobile data, and nothing breaks off.',
  sections: [
    {
      heading: 'Why a download stops at the door',
      html: `
<p>You leave the house. Your phone loses the Wi-Fi and switches to mobile data. It now has <b>another IP address</b>.</p>
<p>A TCP connection is recognised by its four values: both addresses, both ports. One of them is different now. For the server, that is a stranger. The old connection leads to an address that no longer exists. The app has to notice that, connect again, and often start from the beginning.</p>
`
    },
    {
      heading: 'A number instead of an address',
      html: `
<p>QUIC doesn't recognise a connection by its address, but by the <b>connection ID</b>. This is a random number in every packet. If a packet with a known ID comes from a new address, the server knows: this is still the same phone.</p>
<p>This is called <b>connection migration</b>:</p>
<ol><li>The phone sends a packet from the new address. It uses a <b>new</b> ID from a stock that both sides have exchanged before.</li><li>The server sends a random number to the new address: PATH_CHALLENGE.</li><li>The phone sends the same number back: PATH_RESPONSE. Now it is certain that it really is there.</li><li>It goes on where it stopped. The window for the speed starts small again, because the new way is unknown.</li></ol>
`,
      tip: 'Why a new ID? Otherwise, somebody who can watch both networks would recognise you by the number: the same person was at home before, and is at the station now.'
    },
    {
      heading: 'The step in the middle protects others',
      html: `
<p>Without step 2, somebody could write the address of a stranger into the packet. The server would then send a big video there, and flood the stranger. So the server only sends very little to a new address until the number has come back.</p>
`
    },
    {
      heading: 'It also happens while you sit still',
      html: `
<p>Home routers with NAT forget UDP connections quickly, often after 30 seconds of silence. The next packet then gets another port. TCP would break off here. QUIC notices the new port, checks it, and goes on.</p>
`
    },
    {
      heading: 'Two ways at the same time',
      html: `
<p><b>Multipath</b> goes one step further: Wi-Fi and mobile data are used together, or one of them stands ready. For TCP, this has existed for a long time (MPTCP, for example in the iPhone). For QUIC, it has been a standard since November 2026 (RFC 10069), so it will take a while to arrive in apps.</p>
`
    }
  ],
  exercises: [
    {
      id: 'quic-migration-1',
      title: 'With TCP and with QUIC',
      instructions: `<p>Do the walk twice: once with <code>download --tcp</code>, once with <code>download --quic</code>. Move the phone while the numbers are running, and back again before the second try.</p>`,
      kind: 'net',
      net: `ap ap1 24,18 ssid=Birch pass=oak-table-1 ch5=36 off24=yes power=-5 label="Wi-Fi at home"
phone anna 10,48 wifi=Birch pass=oak-table-1 cards=lte0 ip=192.168.1.20/24 gw=192.168.1.1 os=linux label="Anna's phone"
router home 48,18 g0/0=192.168.1.1/24 g0/1=10.1.0.2/30 label="Home router"
router mast 50,84 g0/0=100.64.0.1/24 g0/1=10.2.0.2/30 label="Mobile mast"
router isp 68,50 g0/0=10.1.0.1/30 g0/1=10.2.0.1/30 g0/2=203.0.113.1/24 label=Internet
server srv 90,50 ip=203.0.113.80/24 gw=203.0.113.1 label=Shop
ap1 -- home:g0/0
anna:lte0 -- mast:g0/0 ms=15 rate=5
home:g0/1 -- isp:g0/0 ms=5 rate=7
mast:g0/1 -- isp:g0/1 ms=5
isp:g0/2 -- srv ms=3
config home
ip route 0.0.0.0 0.0.0.0 10.1.0.1
end
config mast
ip route 0.0.0.0 0.0.0.0 10.2.0.1
end
config isp
ip route 192.168.1.0 255.255.255.0 10.1.0.2
ip route 100.64.0.0 255.255.255.0 10.2.0.2
end`,
      more: {anna: { hosts: { 'shop.birch.example': '203.0.113.80' }, more: [{ on: 'lte0', ip: '100.64.0.20/24' }, { route: '0.0.0.0/0', via: '100.64.0.1', metric: 700 }] }, srv: { serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/film': 'x'.repeat(9e6) } } } }},
      open: 'anna',
      h: 300,
      capture: false,
      say: 'download --quic https://shop.birch.example/film',
      goals: [
      { t: 'Lose the Wi-Fi during a download over TCP, until it starts again from the beginning', f: function (n, h) { return (h.saw('anna', /over TCP, after \d+ attempts/)); } },
      { t: 'Lose the Wi-Fi during a download over QUIC, and still finish it', f: function (n, h) { return (h.saw('anna', /over QUIC, moved to another network/)); } }
    ],
      ask: [
      { q: 'How did the server know that it was still the same phone?', options: [['By the MAC address', 'It never gets further than the next router.'], ['By the connection ID in the packets', 'It doesn\'t depend on the address.'], ['Anna had to sign in again', 'She didn\'t notice anything.'], ['By the IP address', 'It is a different one now.']], answer: 1 }
    ],
      hint: 'The address is <code>https://shop.birch.example/film</code>. You have more than ten seconds to move the phone.<br>If the phone is too close to the access point, it keeps the Wi-Fi. Drag it next to the mast.',
      solution: `@wait 4
@anna
download --tcp https://shop.birch.example/film &
@wait 4
@move anna 70,88
@wait 60
@move anna 10,48
@wait 6
@anna
download --quic https://shop.birch.example/film &
@wait 4
@move anna 70,88
@wait 30`
    }
  ],
  quiz: [
    { q: 'Why does a TCP connection break when the phone goes from Wi-Fi to mobile data?', options: ['Mobile data doesn\'t allow TCP', 'The password is different', 'The address of the phone changes, and TCP recognises the connection by it', 'The phone is switched off for a moment'], answer: 2, explain: 'For the server, packets from the new address belong to nobody.' },
    { q: 'The server receives a known connection ID from a new address. What does it do first?', options: ['It closes the connection', 'It sends everything to both addresses', 'It sends a random number there and waits until it comes back', 'It asks for the password'], answer: 2, explain: 'Otherwise somebody could direct the data at a stranger.' },
    { q: 'Why does the phone use a new connection ID after the change?', options: ['The old one is too short', 'So that nobody can follow it from one network to the other', 'The server has forgotten the old one', 'To make it faster'], answer: 1, explain: 'The number itself would otherwise be a trace.' }
  ],
  project:
  {
    id: 'quic-migration-p',
    title: 'The way out is missing',
    instructions: `<p>Ben walks around in the yard with the tablet. His download over QUIC still breaks off as soon as he loses the Wi-Fi. He says: "So QUIC doesn't work."</p>
<p>The tablet has a mobile card <code>lte0</code> with an address, and the mast is <code>100.64.0.1</code>. Find out what is missing, add it, and finish a download while you walk out of the Wi-Fi. At home, the Wi-Fi should still be preferred.</p>`,
    kind: 'net',
    net: `ap ap1 24,18 ssid=Birch pass=oak-table-1 ch5=36 off24=yes power=-5 label="Wi-Fi workshop"
phone ben 10,48 wifi=Birch pass=oak-table-1 cards=lte0 ip=192.168.1.21/24 gw=192.168.1.1 os=linux label="Ben's tablet"
router home 48,18 g0/0=192.168.1.1/24 g0/1=10.1.0.2/30 label="Router"
router mast 50,84 g0/0=100.64.0.1/24 g0/1=10.2.0.2/30 label="Mobile mast"
router isp 68,50 g0/0=10.1.0.1/30 g0/1=10.2.0.1/30 g0/2=203.0.113.1/24 label=Internet
server srv 90,50 ip=203.0.113.80/24 gw=203.0.113.1 label=Shop
ap1 -- home:g0/0
ben:lte0 -- mast:g0/0 ms=15 rate=5
home:g0/1 -- isp:g0/0 ms=5 rate=7
mast:g0/1 -- isp:g0/1 ms=5
isp:g0/2 -- srv ms=3
config home
ip route 0.0.0.0 0.0.0.0 10.1.0.1
end
config mast
ip route 0.0.0.0 0.0.0.0 10.2.0.1
end
config isp
ip route 192.168.1.0 255.255.255.0 10.1.0.2
ip route 100.64.0.0 255.255.255.0 10.2.0.2
end`,
    more: {ben: { hosts: { 'shop.birch.example': '203.0.113.80' }, more: [{ on: 'lte0', ip: '100.64.0.21/24' }] }, srv: { serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/film': 'x'.repeat(9e6) } } } }},
    open: 'ben',
    h: 300,
    capture: false,
    goals: [
    { t: 'The tablet has a second default route over lte0', f: function (n, h) { return (h.dev('ben').stack.statics.some((r) => r.len === 0 && r.via === '100.64.0.1')); } },
    { t: 'It has a larger metric, so the Wi-Fi stays the first choice', f: function (n, h) { return (h.dev('ben').stack.statics.some((r) => r.len === 0 && r.via === '100.64.0.1' && r.metric > 0)); } },
    { t: 'A download over QUIC survives the walk', f: function (n, h) { return (h.saw('ben', /over QUIC, moved to another network/)); } }
  ],
    hint: '<code>ip route</code> shows all the ways. Which one is left when the Wi-Fi is gone?<br><code>sudo ip route add default via 100.64.0.1 dev lte0 metric 700</code>',
    solution: `@wait 4
@ben
ip route
sudo ip route add default via 100.64.0.1 dev lte0 metric 700
ip route
download --quic https://shop.birch.example/film &
@wait 4
@move ben 70,88
@wait 30`
  }
});
