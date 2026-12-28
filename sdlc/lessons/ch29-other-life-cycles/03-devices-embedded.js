window.LESSONS.push({
  id: 'devices-embedded',
  title: 'Devices and embedded software',
  summary: 'Hardware has dates that can\'t be moved, and updates have to reach a drawer in Norway.',
  sections: [
    {
      heading: 'The smart plant pot',
      html: `
<p>Omar has an idea: a <b>pot that says when it's thirsty</b>. A sensor in the soil, a small chip, a battery, a lamp, and a connection to the Plant Clinic app. 5,000 pieces for Christmas.</p>
<p>And suddenly, the life cycle has a second clock. Software can be changed on 20 December. A plastic mould can't.</p>
`
    },
    {
      heading: 'What\'s different',
      html: `
<ul><li><b>The date of the hardware counts.</b> Moulds take 8 to 12 weeks, parts from the other side of the world even longer. What has to do with hardware has to be decided <i>early</i>, everything else as <i>late</i> as possible</li><li><b>Little of everything:</b> perhaps 256 KB of memory, a battery that has to last two years. The languages are mostly C, C++, more and more Rust. Often with a small operating system such as <b>Zephyr</b> or FreeRTOS</li><li><b>Test on real things:</b> on a table with ten pots, one of them in the fridge. And before the hardware's there: on a simulator</li><li><b>Production is part of it:</b> each pot is given its key and is tested on the line, in 20 seconds</li><li><b>Approvals:</b> radio, safety, battery, disposal. In the EU, the Cyber Resilience Act as well</li></ul>
`
    },
    {
      heading: 'Updates in the field',
      html: `
<p>5,000 pots in 5,000 homes. If you send out a faulty update, you can't visit them. A pot that no longer starts is called a <b>brick</b>. That's why:</p>
<ul><li><b>Two places</b> in the memory (A and B): the new version goes into the free one. If it doesn't start, the old one comes back by itself</li><li><b>Signed:</b> the pot only takes updates from you</li><li><b>1%, then 10%, then all</b>, and stop if fewer pots report back than before</li><li><b>Say how long</b> there will be updates. For the CRA that's the <i>support period</i>, usually at least five years</li><li><b>And at the end?</b> The pot should still be a pot if the server's switched off one day</li></ul>
`,
      tip: 'Build the update function <i>first</i>, before the pretty lamp. Whoever can update can still repair nearly everything after Christmas. Whoever can\'t has to be right the first time.'
    }
  ],
  exercises: [
    {
      id: 'devices-embedded-1',
      title: 'Early or late?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Decide early', 'Decide late'],
      items: [
      { text: 'The kind of battery', bucket: 'Decide early', why: 'The mould depends on it' },
      { text: 'The text in the app when it\'s thirsty', bucket: 'Decide late', why: 'Can be changed on the last evening' },
      { text: 'Whether there\'s a radio chip inside', bucket: 'Decide early', why: 'Has to be ordered, and approved' },
      { text: 'At what dryness the lamp goes on', bucket: 'Decide late', why: 'A number that you learn from use' },
      { text: 'How the update gets in', bucket: 'Decide early', why: 'Can\'t be added later on' },
      { text: 'How many days ahead a reminder comes', bucket: 'Decide late', why: 'Lives in the app' }
    ]
    },
    {
      id: 'devices-embedded-2',
      title: 'It\'s 1 October, and a sensor measures 8% too low',
      instructions: `<p>The boards have been produced already.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Say nothing, 8% won\'t be noticed', why: '5,000 people water too much. Root rot is Lena\'s most common case.' },
      { text: 'Leave the sensor out', why: 'Then it\'s a pot with a lamp.' },
      { text: 'Have 5,000 new boards made', why: '$90,000, and Christmas is over.' },
      { text: 'Correct it in the software, with a test on 50 pots from the line', why: 'That\'s what the second clock is for. And the cause goes on the list for the next batch.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What has to be decided early with a device?', options: ['Everything that\'s in the hardware, and the way updates get in', 'The texts in the app', 'The colour of the website'], answer: 0, explain: 'A mould can\'t be changed on 20 December.' },
    { q: 'What are two places (A and B) in the memory for?', options: ['For twice as many functions', 'If the new version doesn\'t start, the old one comes back by itself', 'One for Android, one for iOS'], answer: 1, explain: 'Otherwise a faulty update turns it into a brick.' },
    { q: 'Why send an update to 1% first?', options: ['Because the battery\'s weak', 'It\'s more polite', 'So that a fault hits 50 pots instead of 5,000'], answer: 2, explain: 'The staircase from Lesson 23.3, only without a way to visit them.' }
  ],
  project:
  {
    id: 'devices-embedded-p',
    title: 'Something you can touch',
    instructions: `<p>Plan the software for a small device, one that you've got at home or have always wanted.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does it do? What has to be decided early?', placeholder: '...', rows: 4 }, { label: '2. What can be decided late, or changed by an update?', placeholder: '...', rows: 4 }, { label: '3. How do you test it before the hardware\'s there?', placeholder: '...', rows: 4 }, { label: '4. How do updates get in, and what if one fails?', placeholder: '...', rows: 4 }, { label: '5. What does it still do when your server is switched off?', placeholder: '...', rows: 4 }],
    checklist: ['The early and the late decisions are separate', 'There\'s a way back for a failed update', 'It isn\'t rubbish without the internet'],
    model: `<p><b>Device:</b> a hook that notices whether the key to the shed is hanging on it.</p>
<p><b>Early:</b> switch or magnet, battery, case. <b>Late:</b> when it sends a message.</p>
<p><b>Beforehand:</b> a small program that pretends to be the hook.</p>
<p><b>Update:</b> by cable, once a year. If it goes wrong: the button for "as new".</p>
<p><b>Without a server:</b> a red lamp when the key's missing. That was the most important part anyway.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
