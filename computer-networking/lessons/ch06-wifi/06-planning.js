window.LESSONS.push({
  id: 'planning',
  title: 'Planning coverage',
  summary: 'Site surveys, channel plans, and power levels.',
  sections: [
    {
      heading: 'Three steps',
      html: `
<ol><li><b>Before</b>: a floor plan with walls and materials. Mark where people work and where nobody needs Wi-Fi. A planning tool predicts the coverage.</li><li><b>Try</b>: put one access point on a tripod and measure. Reality has metal shelves that no plan shows.</li><li><b>After</b>: walk through the building with a laptop and measure everything (<b>site survey</b>). Correct places, channels and power.</li></ol>
`
    },
    {
      heading: 'Plan for people, not for metres',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Rule of thumb</th></tr><tr><td>How strong at the edge?</td><td>-67 dBm for calls and video</td></tr><tr><td>How many active devices per access point?</td><td>About 25 to 50, less with a lot of video</td></tr><tr><td>How much overlap?</td><td>15 to 20 percent</td></tr><tr><td>How wide are the channels?</td><td>20 MHz at 2.4 GHz, 40 MHz in dense offices, 80 only if few neighbours are there</td></tr><tr><td>Where to?</td><td>In the middle of the room, on the ceiling, not behind metal</td></tr></table></div>
`
    },
    {
      heading: 'Channels like a map',
      html: `
<p>Access points that hear each other need different channels. It is like colouring a map: no two neighbours get the same colour. In the 2.4 GHz band there are only three colours, in the 5 GHz band many more. Remember that a building has floors, too: the neighbour above also counts.</p>
`,
      tip: 'Some 5 GHz channels (52 to 144) are shared with radar. If the access point detects one, it must leave the channel at once. Near an airport or a weather radar, better use the channels 36 to 48.'
    }
  ],
  exercises: [
    {
      id: 'planning-1',
      title: 'Where does it hang?',
      instructions: `<p>There is one place for the access point in a long office with a metal archive room at one end. Where do you put it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'On the floor under a desk', why: 'Legs, desks and drawers are in the way.' },
      { text: 'On the ceiling in the middle of the office', why: 'Free view in all directions.' },
      { text: 'At the outer wall next to the window', why: 'Half of the signal goes to the car park.' },
      { text: 'In the archive room, it can be locked there', why: 'The metal keeps the signal inside.' }
    ],
      answer: 1
    },
    {
      id: 'planning-2',
      title: 'From empty plan to finished Wi-Fi',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask how many people work where, and with what', 'Draw the plan with walls and materials', 'Test with one access point on site', 'Mount the access points and connect them with cables', 'Measure everywhere and correct channels and power']
    }
  ],
  quiz: [
    { q: 'Which signal at the edge do you plan for video calls?', options: ['-30 dBm', '-67 dBm', '-85 dBm', '0 dBm'], answer: 1, explain: 'Below that, speed and reliability fall quickly.' },
    { q: 'Why do you walk through the building with a measuring device after the installation?', options: ['To count the steps', 'Because reality has metal, furniture and neighbours that no plan shows', 'Because it is required by the password', 'To charge the access points'], answer: 1, explain: 'Only then do you correct places, channels and power.' },
    { q: 'Two access points in neighbouring rooms both use channel 36. What is the consequence?', options: ['They double the speed', 'They switch each other off', 'They share the airtime of one channel', 'Nothing at all'], answer: 2, explain: 'Devices of both rooms wait for each other.' }
  ],
  project:
  {
    id: 'planning-p',
    title: 'Four access points, one plan',
    instructions: `<p>The four access points were unpacked and hung up. All of them send on the same channels with full power, and nobody is satisfied. Set in their settings:</p>
<ul><li>5 GHz: no two access points use the same channel.</li><li>2.4 GHz: neighbours that hang side by side use different channels out of 1, 6 and 11. Diagonal ones may be equal.</li><li>The power is 14 dBm at most.</li><li>All four devices stay connected with -67 dBm or better.</li></ul>`,
    kind: 'net',
    net: `ap a 16,20 ssid=Birch pass=oak-table-1 ch=1 ch5=36 power=20 label="AP 1"
ap b 60,20 ssid=Birch pass=oak-table-1 ch=1 ch5=36 power=20 label="AP 2"
ap c 16,72 ssid=Birch pass=oak-table-1 ch=1 ch5=36 power=20 label="AP 3"
ap d 60,72 ssid=Birch pass=oak-table-1 ch=1 ch5=36 power=20 label="AP 4"
switch sw1 90,46 host=SW1
laptop anna 30,24 wifi=Birch pass=oak-table-1 ip=192.168.1.10/24
laptop ben 75,26 wifi=Birch pass=oak-table-1 ip=192.168.1.11/24
laptop lena 30,80 wifi=Birch pass=oak-table-1 ip=192.168.1.12/24
laptop cleo 75,80 wifi=Birch pass=oak-table-1 ip=192.168.1.13/24
a -- sw1:g0/1
b -- sw1:g0/2
c -- sw1:g0/3
d -- sw1:g0/4`,
    open: 'a',
    h: 380,
    capture: false,
    tab: 'settings',
    goals: [
    { t: 'All four use different 5 GHz channels', f: function (n, h) { return (new Set(['a', 'b', 'c', 'd'].map((k) => String(h.dev(k).set.ch5))).size === 4); } },
    { t: 'Neighbours use different 2.4 GHz channels out of 1, 6 and 11', f: function (n, h) { return (['a', 'b', 'c', 'd'].every((k) => ['1', '6', '11'].includes(String(h.dev(k).set.ch))) && [['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'd']].every(([x, y]) => String(h.dev(x).set.ch) !== String(h.dev(y).set.ch))); } },
    { t: 'The power is 14 dBm at most', f: function (n, h) { return (['a', 'b', 'c', 'd'].every((k) => +h.dev(k).set.power <= 14)); } },
    { t: 'Everybody has -67 dBm or better, on a channel without other access points', f: function (n, h) { return (['anna', 'ben', 'lena', 'cleo'].every((k) => h.dev(k).radio && h.dev(k).radio.dbm >= -67 && h.dev(k).radio.share === 1)); } }
  ],
    hint: 'Nearly everything fits with two channels in the 2.4 GHz band, like a chessboard.',
    solution: `@set a ch=1 ch5=36 power=14
@set b ch=6 ch5=52 power=14
@set c ch=6 ch5=100 power=14
@set d ch=1 ch5=149 power=14
@wait 10`
  }
});
