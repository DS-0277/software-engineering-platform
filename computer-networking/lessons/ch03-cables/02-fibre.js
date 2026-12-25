window.LESSONS.push({
  id: 'fibre',
  title: 'Fibre',
  summary: 'Light in glass, single-mode and multimode, transceivers, and light levels.',
  sections: [
    {
      heading: 'Light that can\'t get out',
      html: `
<p>A glass fibre is about as thick as a hair, and only its <b>core</b> in the middle carries light. Around the core lies another kind of glass, the <b>cladding</b>. When light hits the border between the two at a flat angle, it is reflected completely. So it bounces along the fibre, around gentle bends, for many kilometres.</p>
`
    },
    {
      heading: 'Two families',
      html: `
<div class="tbl"><table><tr><th></th><th>Multimode</th><th>Single-mode</th></tr><tr><td>Core</td><td>50 micrometres, wide</td><td>about 9 micrometres, very thin</td></tr><tr><td>Light takes</td><td>many paths at once</td><td>one path</td></tr><tr><td>Reach at 10 Gbit/s</td><td>300 to 400 m</td><td>10 km and far more</td></tr><tr><td>Names</td><td>OM3, OM4, OM5, often a turquoise jacket</td><td>OS2, usually a yellow jacket</td></tr><tr><td>Transceivers</td><td>cheaper</td><td>a little more expensive</td></tr></table></div>
<p>In a multimode fibre, some light takes a longer zigzag than the rest. After a few hundred metres, the pulses blur into each other. A thin core leaves only one path, so the pulses stay sharp. New cables between buildings are nearly always single-mode, because the glass stays useful when the speed goes up.</p>
`
    },
    {
      heading: 'The transceiver',
      html: `
<p>A switch has empty slots for <b>transceivers</b>, small modules that turn electrical signals into light. The size says how fast they are: SFP for 1 Gbit/s, SFP+ for 10, SFP28 for 25, QSFP28 for 100, and QSFP-DD or OSFP for 400 and 800 Gbit/s.</p>
<p>Most fibre links use two fibres, one for each direction. So <b>transmit on one side goes to receive on the other</b>. If a new link stays dark, the most common reason is simple: the two fibres are swapped.</p>
`
    },
    {
      heading: 'Counting light',
      html: `
<p>Light power is measured in <b>dBm</b>. 0 dBm is one milliwatt. The scale is logarithmic: every 3 dB less means half of the light, and 10 dB less means a tenth.</p>
<div class="tbl"><table><tr><th>What eats light</th><th>Typical loss</th></tr><tr><td>Single-mode fibre, 1310 nm</td><td>0.35 dB per kilometre</td></tr><tr><td>Single-mode fibre, 1550 nm</td><td>0.2 dB per kilometre</td></tr><tr><td>A clean connector</td><td>0.3 to 0.5 dB</td></tr><tr><td>A dirty connector</td><td>3 dB and much more</td></tr></table></div>
<p>Add up all losses and compare: what the sender gives, minus the losses, must stay above what the receiver needs. This sum is called the <b>link budget</b>.</p>
`,
      tip: 'Never look into a fibre or a port. The light is invisible to your eyes, but it can hurt them. And clean every connector before you plug it in: a grain of dust is as big as the core.'
    }
  ],
  exercises: [
    {
      id: 'fibre-1',
      title: 'Which fibre?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Multimode', 'Single-mode'],
      items: [
      { text: '30 m between two racks in the same room, cheap modules', bucket: 'Multimode', why: '' },
      { text: 'OM4 with a turquoise jacket', bucket: 'Multimode', why: '' },
      { text: '6 km across the town', bucket: 'Single-mode', why: '' },
      { text: '9 micrometre core', bucket: 'Single-mode', why: '' },
      { text: 'A new cable to a building 200 m away that should last 25 years', bucket: 'Single-mode', why: 'Multimode would work today, but single-mode has room for every later speed.' }
    ]
    },
    {
      id: 'fibre-2',
      title: 'Read the light',
      instructions: `<p>The workshop is connected with fibre, and Ben complains about slow downloads. Look at both switches.</p>
<ol><li>On SW1, run <code>show interfaces transceiver</code>.</li><li>Do the same on SW2 and compare the received power (Rx).</li><li>Answer the question.</li></ol>`,
      kind: 'net',
      net: `pc anna 8,40 ip=192.168.1.10/24
switch sw1 34,40 host=SW1
switch sw2 66,40 host=SW2
pc ben 92,40 ip=192.168.1.11/24
anna -- sw1
sw1:g0/8 -- sw2:g0/8 kind=fibre loss=0.03 dbm=-19.7
sw2 -- ben`,
      open: 'sw1',
      h: 200,
      cap: 'sw1',
      goals: [
      { t: 'You looked at the light on SW1', f: function (n, h) { return (h.ran('sw1', /interfaces transceiver/)); } },
      { t: 'You looked at the light on SW2', f: function (n, h) { return (h.ran('sw2', /interfaces transceiver/)); } }
    ],
      ask: [
      { q: 'This module needs at least -14 dBm. What do you think?', options: [['All is well, -19.7 is more than -14', 'Minus numbers: -19.7 is less light than -14.'], ['Far too little light arrives. First clean and check the connectors', 'The senders give -2.1 dBm, so about 17 dB get lost on a short line. That is dirt, a tight bend or a broken fibre.'], ['Too much light arrives', 'That happens with long-range modules on a short line, and then the number would be near 0 or above.']], answer: 1 }
    ],
      solution: `@sw1
show interfaces transceiver
@sw2
show interfaces transceiver`
    }
  ],
  quiz: [
    { q: 'What keeps the light in the core of a fibre?', options: ['A metal layer around the glass', 'Total reflection at the border to the cladding', 'The dark jacket', 'A magnet in the plug'], answer: 1, explain: 'At a flat angle, the border between the two kinds of glass reflects everything.' },
    { q: 'Why does single-mode fibre reach much further than multimode?', options: ['Its light is brighter', 'It has a thicker core', 'The light has only one path, so pulses don\'t blur into each other', 'It is always cooled'], answer: 2, explain: 'In a wide core, light arrives over many paths of different length.' },
    { q: 'The received power falls from -6 dBm to -9 dBm. How much light is left?', options: ['Two thirds', 'Half', 'A third', 'A thousandth'], answer: 1, explain: '3 dB less means half.' }
  ],
  project:
  {
    id: 'fibre-p',
    title: 'A link budget for the town',
    instructions: `<p>Birch & Co. opens a shop on the other side of the town. The fibre between the two houses is 24 km long, single-mode, 1310 nm. It has 4 connectors with 0.5 dB each and 6 splices with 0.1 dB each. The module sends at least -3 dBm and needs at least -14 dBm to receive.</p>
<p>Work out the level at the other end. Is there enough left? Keep 3 dB as a reserve for ageing and repairs. What would you change if it is too tight?</p>`,
    kind: 'decision',
    prompts: [{ label: 'The sum', placeholder: 'Fibre ... dB, connectors ... dB, splices ... dB', rows: 4 }, { label: 'My decision', placeholder: '...', rows: 4 }],
    checklist: ['I added up all three losses', 'I compared the result with the need plus the reserve', 'I proposed a change that really helps'],
    model: `<p><b>The losses.</b> 24 km × 0.35 dB make 8.4 dB. Four connectors make 2 dB, and six splices 0.6 dB. Together that is <b>11 dB</b>.</p>
<p><b>The level.</b> -3 dBm minus 11 dB is <b>-14 dBm</b>. That is exactly what the receiver needs, so there is no reserve at all. A single dirty connector would break the link.</p>
<p><b>My decision.</b> This module is not good enough. A module for 1550 nm loses only 0.2 dB per km, so the fibre costs 4.8 dB instead of 8.4 dB. Then -3 - 7.4 = -10.4 dBm arrive, which leaves 3.6 dB of reserve. A stronger module for 40 km would work too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
