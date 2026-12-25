window.LESSONS.push({
  id: 'many-aps',
  title: 'Many access points',
  summary: 'Roaming, controllers, mesh, and guest networks across a building.',
  sections: [
    {
      heading: 'One name, many senders',
      html: `
<p>A large house needs several access points. They all send the <b>same network name</b> with the same password. Your phone sees one network and joins the best sender. When you walk on, it changes to another one. This is called <b>roaming</b>.</p>
`
    },
    {
      heading: 'The phone decides',
      html: `
<p>Not the network, but the <b>device</b> decides when to change. Some let go late: they cling to a weak access point at the other end of the hall, although a strong one hangs right above them. These are called <b>sticky clients</b>. What helps:</p>
<ul><li>Place the access points so that their areas overlap a little, about 15 to 20 percent.</li><li><b>Don't send with full power.</b> Then the signal gets weak soon enough, and the device looks for a better one.</li><li>Three additions to the standard help: <b>802.11k</b> (a list of neighbours), <b>802.11v</b> (a hint to change), and <b>802.11r</b> (a quick greeting, so that a phone call doesn't break off).</li></ul>
`
    },
    {
      heading: 'Who controls the access points?',
      html: `
<p>Three access points can be set up by hand, thirty can't. A <b>controller</b> knows them all: it hands out the settings, chooses channels and power, and shows who is connected where. It can be a device in the rack, a program, or a service in the cloud. When the controller fails, the access points usually carry on with the last settings.</p>
`
    },
    {
      heading: 'Mesh: access points without a cable',
      html: `
<p>In a <b>mesh</b>, an access point gets its data by radio from another one. This is handy where no cable can go. But every frame then flies through the air twice. If both hops use the same channel, that costs about half of the speed. Good systems use their own band for the link between the access points. The rule remains: <b>a cable is better, wherever it is possible.</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'many-aps-1',
      title: 'Cable or mesh?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Cable', 'Mesh'],
      items: [
      { text: 'A new office building with sockets in every ceiling', bucket: 'Cable', why: '' },
      { text: 'A hall with 200 people and video calls', bucket: 'Cable', why: '' },
      { text: 'A listed old house in which no holes may be drilled', bucket: 'Mesh', why: '' },
      { text: 'A garden party for one weekend', bucket: 'Mesh', why: '' },
      { text: 'A holiday flat where one corner has no signal and nobody wants to lay cables', bucket: 'Mesh', why: '' }
    ]
    },
    {
      id: 'many-aps-2',
      title: 'Walk through the building',
      instructions: `<p>Two access points have the same network. Lena's laptop hangs on the left one.</p>
<ol><li>Look at the connection with <code>iw dev wlan0 link</code> and note the signal.</li><li>Drag the laptop on the map slowly to the right, until it changes the access point. Look at the connection again.</li></ol>`,
      kind: 'net',
      net: `ap ap1 14,26 ssid=Birch pass=oak-table-1 ch=1 ch5=36 power=11 label="AP West"
ap ap2 86,26 ssid=Birch pass=oak-table-1 ch=6 ch5=100 power=11 label="AP East"
plain sw 50,20 label=Switch
laptop lena 16,78 wifi=Birch pass=oak-table-1 ip=192.168.1.12/24
server web 50,84 ip=192.168.1.80/24 label="Web server"
ap1 -- sw
ap2 -- sw
web -- sw`,
      open: 'lena',
      h: 320,
      cap: 'lena',
      goals: [
      { t: 'You looked at the connection', f: function (n, h) { return (h.ran('lena', /iw dev/)); } },
      { t: 'The laptop has changed to AP East', f: function (n, h) { return (!!h.dev('lena').radio && h.dev('lena').radio.ap === h.dev('ap2')); } },
      { t: 'It still reaches the web server', f: function (n, h) { return (!!h.dev('lena').radio && h.dev('lena').radio.ap === h.dev('ap2') && h.ping('lena', '192.168.1.80')); } }
    ],
      ask: [
      { q: 'Who decided when to change?', options: [['The access point', 'It can only give a hint.'], ['The laptop', 'It compares the signals and changes when the other one is clearly better.'], ['The switch', 'It only notices that the address now appears at another port.']], answer: 1 }
    ],
      solution: `@lena
iw dev wlan0 link
@move lena 86,78
@wait 10
@lena
iw dev wlan0 link`
    },
    {
      id: 'many-aps-3',
      title: 'More power for all?',
      instructions: `<p>In a hotel, eight access points send with full power. Guests complain about slow Wi-Fi, although the phones show full bars. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Lower the power, and give neighbours different channels', why: 'Each access point then serves its own rooms, and devices change in time.' },
      { text: 'All on the same channel, so that roaming gets easier', why: 'Then all of them share the time of one channel.' },
      { text: 'Switch off 5 GHz', why: 'That takes away the best part.' },
      { text: 'Even more access points at full power', why: 'Then even more of them hear and disturb each other.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Who decides during roaming when to change the access point?', options: ['The controller alone', 'The device itself', 'The internet provider', 'The strongest access point'], answer: 1, explain: 'The network can only make suggestions.' },
    { q: 'Why does a mesh link often cost half of the speed?', options: ['Because the cable is too thin', 'Because every frame flies through the same air twice', 'Because mesh isn\'t encrypted', 'Because it uses only 2.4 GHz'], answer: 1, explain: 'Except when the link between the access points has its own radio.' },
    { q: 'Why don\'t you let all access points send with full power?', options: ['It is too expensive', 'They would disturb each other more, and devices would cling to distant ones', 'Full power isn\'t encrypted', 'Because of the colour of the lamps'], answer: 1, explain: 'Many small areas work better than a few huge ones.' }
  ],
  project:
  {
    id: 'many-aps-p',
    title: 'A plan for the new building',
    instructions: `<p>Birch & Co. moves into a building with two floors, 60 people, a workshop with metal machines, and a shop with guests. Write down how you organise the Wi-Fi: which networks (SSIDs) exist, who uses them with which kind of security and VLAN, how the access points are connected, and who controls them.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The networks', placeholder: '...', rows: 4 }, { label: 'The access points', placeholder: '...', rows: 4 }],
    checklist: ['At most three or four SSIDs, each with a purpose', 'Security and VLAN for each', 'Cables instead of mesh, with a reason'],
    model: `<p><b>Three networks.</b> <code>Birch</code> for employees with WPA3-Enterprise, so that everybody has their own account, in VLAN 10. <code>Birch-Things</code> for scanners and machines that only know a password, WPA2 with a long password, in VLAN 20, without access to the office. <code>Birch-Guests</code> for the shop, in VLAN 90, only to the internet, and guests can't see each other. More networks would only cost airtime, because each of them sends its name ten times per second.</p>
<p><b>The access points</b> hang on the ceiling, four per floor and two more in the workshop, because metal swallows the signal. Each one gets a network cable with PoE. We don't use mesh, because every radio hop costs speed.</p>
<p><b>Control.</b> A controller hands out the settings and chooses channels and power. We set the power to medium, so that devices change early enough.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
