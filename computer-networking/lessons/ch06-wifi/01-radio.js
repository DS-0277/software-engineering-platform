window.LESSONS.push({
  id: 'radio',
  title: 'Radio in plain words',
  summary: 'Bands, channels, signal strength, noise and walls.',
  sections: [
    {
      heading: 'A cable made of air',
      html: `
<p>Wi-Fi does the same job as an Ethernet cable, but its frames travel as radio waves. An <b>access point</b> (AP) sends and listens, and on its back it has a normal network cable. The box from your provider at home is a router, a switch and an access point in one case.</p>
`
    },
    {
      heading: 'Three bands',
      html: `
<div class="tbl"><table><tr><th>Band</th><th>Good</th><th>Bad</th></tr><tr><td><b>2.4 GHz</b></td><td>Reaches far, gets through walls</td><td>Slow and crowded: only three channels fit side by side, and Bluetooth and microwave ovens are here too</td></tr><tr><td><b>5 GHz</b></td><td>Fast, many channels</td><td>Walls take more away</td></tr><tr><td><b>6 GHz</b></td><td>A lot of space, no old devices</td><td>Shortest reach, only newer devices know it. How much of it is free depends on the country</td></tr></table></div>
<p>A band is divided into <b>channels</b>. In the 2.4 GHz band, neighbouring channels overlap. Only <b>1, 6 and 11</b> stay out of each other's way. Channels can be joined to make them wider, from 20 to 40, 80, 160 and 320 MHz. Twice as wide means about twice as fast, but only half as many are left for the neighbours.</p>
`
    },
    {
      heading: 'How strong is the signal?',
      html: `
<p>Received power is measured in <b>dBm</b>, and the numbers are negative. Closer to zero is better.</p>
<div class="tbl"><table><tr><th>Signal</th><th>What to expect</th></tr><tr><td>-30 to -55 dBm</td><td>Excellent</td></tr><tr><td>to -67 dBm</td><td>Good enough for video calls. This is the usual planning goal</td></tr><tr><td>to -75 dBm</td><td>Pages open, calls stutter</td></tr><tr><td>below -80 dBm</td><td>Hardly usable</td></tr></table></div>
<p>What counts in the end is the distance to the <b>noise</b>, the signal-to-noise ratio. With -65 dBm and noise at -95 dBm, 30 dB are left, and that is fine. In a loud environment with noise at -75 dBm, the same signal is poor.</p>
`
    },
    {
      heading: 'What walls take away',
      html: `
<div class="tbl"><table><tr><th>In the way</th><th>Loses about</th></tr><tr><td>Light wall, wooden door</td><td>3 to 4 dB</td></tr><tr><td>Brick wall</td><td>6 to 10 dB</td></tr><tr><td>Concrete with steel</td><td>15 to 25 dB</td></tr><tr><td>Metal shelf, lift, mirror</td><td>Almost everything</td></tr></table></div>
<p>Remember: 3 dB less is half of the power. One concrete wall leaves less than a hundredth.</p>
`,
      tip: '"Full bars" only means that you hear the access point well. It says nothing about how many others want to talk at the same time, or how fast the line behind it is.'
    }
  ],
  exercises: [
    {
      id: 'radio-1',
      title: 'Which band?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['2.4 GHz', '5 or 6 GHz'],
      items: [
      { text: 'A garden sensor behind two walls that sends a few bytes per hour', bucket: '2.4 GHz', why: '' },
      { text: 'A cheap smart lamp', bucket: '2.4 GHz', why: '' },
      { text: 'A laptop for video calls in the meeting room', bucket: '5 or 6 GHz', why: '' },
      { text: 'Large file copies next to the access point', bucket: '5 or 6 GHz', why: '' },
      { text: 'An office in a building with 30 neighbouring networks', bucket: '5 or 6 GHz', why: 'In the 2.4 GHz band, all of them share three channels.' }
    ]
    },
    {
      id: 'radio-2',
      title: 'Three access points in one hall',
      instructions: `<p>Which channels do you choose in the 2.4 GHz band?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '1, 2 and 3', why: 'These overlap almost completely and disturb each other.' },
      { text: 'All on 6', why: 'They hear each other and share the time of one channel.' },
      { text: '1, 6 and 11', why: 'The only three that don\'t overlap.' },
      { text: '1, 5 and 9', why: 'Each neighbour is only four channels away, so they still overlap a little.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which signal is the strongest?', options: ['-48 dBm', '-67 dBm', '-80 dBm', '-95 dBm'], answer: 0, explain: 'The number closest to zero wins.' },
    { q: 'Why is 5 GHz often faster than 2.4 GHz?', options: ['Its waves fly faster', 'It has many more and wider channels, and fewer neighbours', 'It gets through walls better', 'It needs no password'], answer: 1, explain: 'All radio waves travel at the speed of light. The space for data is what differs.' },
    { q: 'A signal of -60 dBm meets a concrete wall that takes 20 dB. What arrives?', options: ['-40 dBm', '-3 dBm', '-80 dBm', '-60 dBm'], answer: 2, explain: 'Loss is subtracted: -60 minus 20.' }
  ],
  project:
  {
    id: 'radio-p',
    title: 'Look around',
    instructions: `<p>Use Lena's laptop to look at the Wi-Fi networks nearby and answer the questions. The command is <code>nmcli dev wifi</code>. After that, <code>iw dev wlan0 link</code> shows the connection itself.</p>`,
    kind: 'net',
    net: `ap ap1 24,24 ssid=Birch pass=oak-table-1 ch=1 ch5=36 label="AP Office"
ap ap2 92,30 ssid=Cafe pass=espresso-22 ch=3 ch5=100 power=14 label="Neighbour"
laptop lena 38,74 wifi=Birch pass=oak-table-1 ip=192.168.1.12/24
plain sw 60,50 label=Switch
server web 60,88 ip=192.168.1.80/24 label="Web server"
ap1 -- sw
web -- sw`,
    open: 'lena',
    h: 300,
    cap: 'lena',
    goals: [
    { t: 'You looked for networks', f: function (n, h) { return (h.ran('lena', /nmcli/)); } },
    { t: 'You looked at the connection', f: function (n, h) { return (h.ran('lena', /iw dev/)); } }
  ],
    ask: [
    { q: 'Which network does the laptop use, and in which band?', options: [['Birch, 5 GHz', 'The star stands at channel 36, and channels from 36 on are in the 5 GHz band.'], ['Birch, 2.4 GHz', 'Channel 1 would be 2.4 GHz.'], ['Cafe, 5 GHz', 'Look at the star in the first column.']], answer: 0 },
    { q: 'What is wrong with the 2.4 GHz channels of the two networks?', options: [['Nothing, 1 and 3 are different', 'Different isn\'t enough.'], ['1 and 3 overlap, the neighbour should use 6 or 11', 'Between two channels, there should be a distance of five.'], ['Both have a password', 'That has nothing to do with the channels.']], answer: 1 }
  ],
    solution: `@lena
nmcli dev wifi
iw dev wlan0 link`
  }
});
