window.LESSONS.push({
  id: 'copper',
  title: 'Copper',
  summary: 'Twisted pairs, cable categories, connectors, and why 100 metres is the limit.',
  sections: [
    {
      heading: 'What is inside',
      html: `
<p>A normal network cable holds eight thin copper wires, twisted into <b>four pairs</b>. The twist is not there to keep them tidy. It protects the signal.</p>
<p>A bit travels as a small difference in voltage <b>between the two wires of a pair</b>. When a motor or a power cable next to it disturbs the line, both wires get nearly the same disturbance, because they keep changing places. The receiver only looks at the difference, so the disturbance cancels itself out.</p>
`
    },
    {
      heading: 'Categories',
      html: `
<p>The category says how clean the signal stays at high frequencies, and so how fast the cable can be.</p>
<div class="tbl"><table><tr><th>Category</th><th>Good for</th><th>Where you meet it</th></tr><tr><td>Cat 5e</td><td>1 Gbit/s up to 100 m, often 2.5 Gbit/s</td><td>Most older offices</td></tr><tr><td>Cat 6</td><td>1 Gbit/s up to 100 m, 10 Gbit/s up to about 55 m</td><td>Homes and offices</td></tr><tr><td><b>Cat 6A</b></td><td>10 Gbit/s up to 100 m</td><td>The usual choice for new buildings</td></tr><tr><td>Cat 8</td><td>25 or 40 Gbit/s up to 30 m</td><td>Between racks in a data centre</td></tr></table></div>
<p>The slowest part decides. A Cat 6A cable with a Cat 5e socket at the end is a Cat 5e line.</p>
`
    },
    {
      heading: '100 metres, plug to plug',
      html: `
<p>Ethernet over copper is made for <b>100 metres</b>: 90 metres of fixed cable in the wall, plus 10 metres of patch cables at both ends. Longer cables may work on a good day and lose frames on a bad one. If the workshop is 180 metres away, you need a switch in between, or fibre.</p>
`
    },
    {
      heading: 'The connector',
      html: `
<p>The plug is called <b>RJ45</b>. The colours follow one of two orders, T568A or T568B. It doesn't matter which one you use, as long as <b>both ends use the same</b>. In the past, two computers needed a special crossover cable. Today every device finds out by itself which pair to send on (auto MDI-X).</p>
`,
      tip: 'Copper conducts more than data. Between two buildings, a lightning strike nearby or a difference in earth potential can destroy the devices at both ends. Between buildings, always use fibre.'
    }
  ],
  exercises: [
    {
      id: 'copper-1',
      title: 'Copper or not?',
      instructions: `<p>Where does a copper cable fit?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Copper is fine', 'Better fibre'],
      items: [
      { text: 'From the wall socket to Anna\'s desk, 3 m', bucket: 'Copper is fine', why: 'A normal patch cable.' },
      { text: 'From the switch to a camera, 60 m, which should get its power through the cable', bucket: 'Copper is fine', why: 'Glass can\'t carry power.' },
      { text: 'Two servers in one rack, 10 Gbit/s', bucket: 'Copper is fine', why: 'Short, and Cat 6A does 10 Gbit/s.' },
      { text: 'To the warehouse in another building, 80 m', bucket: 'Better fibre', why: 'Lightning and earth potential, even though the length would fit.' },
      { text: 'To the workshop, 180 m', bucket: 'Better fibre', why: 'Over 100 m.' },
      { text: 'Right along the motors of the sawmill, 90 m', bucket: 'Better fibre', why: 'Light doesn\'t care about motors.' }
    ]
    },
    {
      id: 'copper-2',
      title: 'Which part limits the speed?',
      instructions: `<p>An office has Cat 6A cables in the wall, Cat 6A sockets, a switch with 1 Gbit/s ports and computers with 2.5 Gbit/s ports. How fast is the link?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '1 Gbit/s', why: 'Both ends agree on the fastest speed that both can do. The switch is the limit.' },
      { text: '2.5 Gbit/s', why: 'The switch can\'t do it.' },
      { text: '10 Gbit/s', why: 'That is what the cable could do. But the devices can\'t.' },
      { text: 'It changes from minute to minute', why: 'The speed is agreed once, when the cable is plugged in.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why are the wires in a network cable twisted in pairs?', options: ['To make the cable stronger', 'So that disturbances hit both wires alike and cancel out', 'To save copper', 'So that the plug fits better'], answer: 1, explain: 'The receiver only looks at the difference between the two wires.' },
    { q: 'How long may a copper Ethernet line be, including the patch cables?', options: ['10 m', '55 m', '100 m', '500 m'], answer: 2, explain: '90 m in the wall and 10 m of patch cables. Beyond that you need a switch in between, or fibre.' },
    { q: 'You need 10 Gbit/s over 80 m of copper. What do you install?', options: ['Cat 5e', 'Cat 6', 'Cat 6A', 'Cat 8'], answer: 2, explain: 'Cat 6 only reaches about 55 m at 10 Gbit/s, Cat 8 only 30 m.' }
  ],
  project:
  {
    id: 'copper-p',
    title: 'Cable the new office',
    instructions: `<p>Birch & Co. rents a new floor: 12 desks, 3 cameras, 2 access points on the ceiling, a printer, and a warehouse 140 metres away across the yard. Write a short order for the electrician. Say which cable goes where, how many sockets each desk gets and why, and what you do about the warehouse.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Inside the office', placeholder: 'Category, sockets per desk, ceiling, spare', rows: 4 }, { label: 'The warehouse', placeholder: '...', rows: 4 }],
    checklist: ['I named a category and gave a reason', 'I planned spare sockets', 'The warehouse gets fibre, with a reason'],
    model: `<p><b>Inside the office</b> we want Cat 6A cables and sockets everywhere. It costs a little more than Cat 6, but the walls are closed for the next 20 years. Each desk gets two sockets, so that a phone or a second device doesn't need a small extra switch under the desk. That makes 24 sockets. The printer gets one, each camera one, and each access point two on the ceiling, because faster access points can use both.</p>
<p><b>All cables end in one patch panel</b> in the technical room. No cable may be longer than 90 metres in the wall. Please measure every line and give us the report. We also want four spare cables to the ceiling.</p>
<p><b>The warehouse</b> is 140 metres away. That is too long for copper, and two buildings have different earth potentials, so copper would also be dangerous for the devices. We want a single-mode fibre cable with at least 12 fibres, in a pipe with a pull string, so that we can add another cable later.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
