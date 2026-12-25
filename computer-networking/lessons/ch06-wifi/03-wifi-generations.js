window.LESSONS.push({
  id: 'wifi-generations',
  title: 'Wi-Fi 4 to Wi-Fi 8',
  summary: 'What each generation added, and what is not finished yet.',
  sections: [
    {
      heading: 'Names and numbers',
      html: `
<p>The standards are called 802.11 plus letters. Since 2018, there are simple numbers as well. A new generation is always compatible with the old ones: both sides use what both can do.</p>
`
    },
    {
      heading: 'What really helps in daily life',
      html: `
<ul><li><b>Wi-Fi 6</b> doesn't aim at the fastest single download. It serves <b>many devices at the same time</b>: a channel is divided into small slices (<b>OFDMA</b>), and several devices get their data in the same moment.</li><li><b>Wi-Fi 6E</b> is Wi-Fi 6 in the 6 GHz band.</li><li><b>Wi-Fi 7</b> can use two bands at the same time (<b>multi-link operation</b>). If one is disturbed, the frames take the other.</li><li><b>Wi-Fi 8</b> is still being written. The final approval is planned for 2028. The goal is not more speed, but <b>reliability</b>: fewer dropouts at the edge of the coverage and while walking around. Devices that are sold as Wi-Fi 8 before that follow a draft.</li></ul>
`
    },
    {
      heading: 'Read the advertising correctly',
      html: `
<p>"BE19000" on the box is the sum of all bands with all antennas, measured on paper. A phone has two antennas and usually one band. In the same room, Wi-Fi 7 gives it perhaps 1.5 to 2.5 Gbit/s, and one room further much less. And if the internet line has 500 Mbit/s, that is the limit.</p>
`
    }
  ],
  exercises: [
    {
      id: 'wifi-generations-1',
      title: 'Which generation brought it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wi-Fi 6', 'Wi-Fi 7', 'Wi-Fi 8'],
      items: [
      { text: 'Several devices served in the same moment (OFDMA)', bucket: 'Wi-Fi 6', why: '' },
      { text: 'Devices agree when they wake up, to save the battery (target wake time)', bucket: 'Wi-Fi 6', why: '' },
      { text: 'Channels that are 320 MHz wide', bucket: 'Wi-Fi 7', why: '' },
      { text: 'Two bands at once (multi-link operation)', bucket: 'Wi-Fi 7', why: '' },
      { text: 'The goal of better reliability instead of a new speed record', bucket: 'Wi-Fi 8', why: '' },
      { text: 'Final approval expected in 2028', bucket: 'Wi-Fi 8', why: '' }
    ]
    },
    {
      id: 'wifi-generations-2',
      title: 'What should Birch & Co. buy?',
      instructions: `<p>The access points are from 2015 (Wi-Fi 5). There are 40 devices, most of them two to four years old. The internet line has 500 Mbit/s. A salesperson recommends waiting for Wi-Fi 8. What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Buy the most expensive "BE24000" model for the reception', why: 'One strong box doesn\'t cover a house with concrete walls.' },
      { text: 'Use 2.4 GHz only, it reaches further', why: 'Then 40 devices share three channels.' },
      { text: 'Wait until 2028', why: 'Two more years of trouble for something that needs new devices as well.' },
      { text: 'Buy good Wi-Fi 6E or 7 access points now, and plan the places well', why: 'Most of the devices already know Wi-Fi 6. The places and channels matter more than the last generation.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is the main goal of Wi-Fi 6 compared with Wi-Fi 5?', options: ['Longer reach through concrete', 'Serving many devices at the same time more efficiently', 'No more passwords', 'Only one device per access point'], answer: 1, explain: 'OFDMA divides a channel among several devices.' },
    { q: 'When is the standard for Wi-Fi 8 expected to be finished?', options: ['It was finished in 2021', '2025', '2028', 'Never'], answer: 2, explain: 'Products before that are built on drafts.' },
    { q: 'Your phone knows Wi-Fi 6, the access point Wi-Fi 7. What happens?', options: ['They can\'t connect', 'They use Wi-Fi 6, which both know', 'The phone gets an update to Wi-Fi 7', 'They use 2.4 GHz only'], answer: 1, explain: 'New generations stay compatible with old ones.' }
  ],
  project:
  {
    id: 'wifi-generations-p',
    title: 'Check an advertisement',
    instructions: `<p>Look for an advertisement for a Wi-Fi router, or use this one: "BE19000 TURBO! Up to 19 gigabit per second for your home! Covers 300 square metres!" Write what the numbers mean, what a normal laptop gets of it, and what you would ask the seller.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What the numbers mean', placeholder: '...', rows: 4 }, { label: 'What arrives at a laptop', placeholder: '...', rows: 4 }, { label: 'My questions', placeholder: '...', rows: 4 }],
    checklist: ['I explained that the number adds up all bands', 'I named a realistic speed', 'I asked at least two questions'],
    model: `<p><b>The number.</b> 19,000 is the sum of three radios: roughly 11,500 on 6 GHz, 5,700 on 5 GHz and 1,400 on 2.4 GHz. No single device uses all of them with all antennas.</p>
<p><b>A laptop</b> has two antennas. In the same room, it reaches perhaps 2 Gbit/s on a very wide channel, and 500 to 800 Mbit/s one room further. If the internet line has 500 Mbit/s, that is the limit for everything from outside.</p>
<p><b>My questions.</b> Do the network sockets on the back have more than 1 Gbit/s? How long will there be security updates? Can I add a second access point later? 300 square metres on one floor without walls, or in a real house?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
