window.LESSONS.push({
  id: 'sharing-air',
  title: 'Sharing the air',
  summary: 'Why Wi-Fi takes turns, hidden devices, and airtime.',
  sections: [
    {
      heading: 'Only one at a time',
      html: `
<p>On a channel, only <b>one</b> device can talk at a time. If two send at once, nobody understands anything. And unlike with a cable, a sender can't hear a collision, because its own signal drowns out everything else. So Wi-Fi is polite:</p>
<ol><li><b>Listen.</b> Is the channel free?</li><li><b>Wait</b> for a random short time.</li><li><b>Send</b>, if it is still free.</li><li>The receiver sends a short <b>acknowledgement</b>. If it doesn't come, repeat, and wait longer next time.</li></ol>
<p>This method is called <b>CSMA/CA</b>. The waiting and the acknowledgements cost time. That is why a connection with "1,200 Mbit/s" really moves about 600 to 800.</p>
`
    },
    {
      heading: 'Airtime is what everybody shares',
      html: `
<p>A frame at 1,000 Mbit/s is over in a moment. The same frame at 12 Mbit/s blocks the channel for a hundred times as long. <b>One slow device in the corner slows down everybody.</b> So the important question isn't "how many devices?", but "how much time do they take?".</p>
`
    },
    {
      heading: 'The hidden device',
      html: `
<p>Anna and Ben both hear the access point, but not each other, because a wall stands between them. Each of them thinks that the channel is free, and they talk at the same time. The cure is a short question first: "May I send?" (<b>RTS</b>), and an answer that everybody hears: "Anna may, for this long" (<b>CTS</b>).</p>
`,
      tip: 'A device that doesn\'t move and has a socket next to it belongs on a cable. Every television and every printer on a cable gives airtime back to the others.'
    }
  ],
  exercises: [
    {
      id: 'sharing-air-1',
      title: 'How a frame gets through the air',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Listen whether the channel is free', 'Wait for a random time', 'Send the frame', 'The receiver checks it and sends an acknowledgement', 'The next device gets its chance']
    },
    {
      id: 'sharing-air-2',
      title: 'The old scanner',
      instructions: `<p>Since the workshop uses an old scanner over Wi-Fi, all laptops there are slow. The scanner sends all day at 11 Mbit/s. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Give the laptops new passwords', why: 'The password doesn\'t change the speed.' },
      { text: 'Buy a faster internet connection', why: 'The bottleneck is in the air, not behind it.' },
      { text: 'Give the access point more power', why: 'The scanner stays just as slow.' },
      { text: 'Connect the scanner with a cable, or give it its own channel', why: 'Then it no longer takes airtime from the others.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'Why can a Wi-Fi device not simply send whenever it wants?', options: ['The law forbids it', 'Two devices that send at the same time on one channel destroy each other\'s frames', 'The access point is too small', 'The password would become visible'], answer: 1, explain: 'So everybody listens first and waits for a random time.' },
    { q: 'What is a hidden device?', options: ['A device without a name', 'A hacker', 'A device that others can\'t hear, although both talk to the same access point', 'A device in a metal box'], answer: 2, explain: 'RTS and CTS help, because everybody hears the answer of the access point.' },
    { q: 'Which device hurts the others most?', options: ['One that is close and downloads fast', 'One far away that sends a lot at a low speed', 'One that is switched off', 'One that uses another channel'], answer: 1, explain: 'Slow frames take the most airtime.' }
  ],
  project:
  {
    id: 'sharing-air-p',
    title: 'Explain it to Anna',
    instructions: `<p>Anna asks: "The internet provider promises 1,000 Mbit/s, and my laptop shows Wi-Fi 1,200 Mbit/s. But a download only runs at 300. Are they cheating?" Explain in simple words where the rest goes, and give her two tips.</p>`,
    kind: 'decision',
    prompts: [{ label: 'My answer', placeholder: 'Hi Anna, ...', rows: 4 }],
    checklist: ['I explained that everybody shares the time', 'I explained the difference between the link speed and the real speed', 'I gave two useful tips'],
    model: `<p>Hi Anna,</p>
<p>nobody is cheating. The 1,200 on your laptop is the speed at which one single frame flies through the air. But before each frame, your laptop has to listen and wait, and after it comes an acknowledgement. So about 700 are left, even if you are alone.</p>
<p>And you are not alone. All devices on the same channel take turns, like people in a conversation. If Ben copies files and three phones load photos at the same time, each of you gets a part of the time. Someone far away takes much longer for the same amount.</p>
<p>Two tips: put the big things on a cable, such as the television, the printer and your computer at the desk. And when you need speed, sit in the same room as the access point.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
