(function () {
  window.LESSONS.push({
    id: 'what-is-the-internet',
    title: 'What the Internet Is',
    summary: 'A light first look at the internet: a network of networks joined by routers, the cables (including under the sea) and radio links that carry it, internet service providers, why data travels in small packets, and the difference between the internet and the web.',
    sections: [
      {
        heading: 'A network of networks',
        html: `
          <p>A <b>network</b> is two or more computers connected so they can exchange data: your home Wi-Fi, a school\'s network, a company\'s data centre. The <b>internet</b> is what you get when tens of thousands of these networks agree to connect to each other and pass each other\'s data along.</p>
          <ul>
            <li>Nobody owns the whole internet. Each network is run by someone (a home, a university, a phone company, Google), and they make deals to connect.</li>
            <li>The joints between networks are <b>routers</b>: small computers whose whole job is to look at where a piece of data is going and send it one step closer.</li>
            <li>The shared rules that make it work are open <b>protocols</b> (TCP/IP, Lesson 3), which is why any device can join.</li>
          </ul>
          <p>This chapter is deliberately light. Networking gets a full course of its own; here you meet the ideas every computer user should know.</p>`
      },
      {
        heading: 'The physical internet',
        html: `
          <p>The internet is very physical. Your data travels over:</p>
          <ul>
            <li><b>Copper</b> cables (telephone lines and Ethernet), carrying electrical signals.</li>
            <li><b>Fibre-optic</b> cables, carrying pulses of light through glass thinner than a hair, at about two-thirds of the speed of light.</li>
            <li><b>Radio</b>: Wi-Fi in your home, 4G and 5G from phone masts, satellites in orbit.</li>
            <li>More than 500 <b>undersea cables</b> crossing the oceans. Almost all traffic between continents goes through these, not satellites.</li>
          </ul>
          <p>Your <b>Internet Service Provider</b> (ISP) connects your home to the rest. ISPs connect to bigger networks and to each other at <b>internet exchange points</b>, huge buildings full of routers where networks swap traffic.</p>`
      },
      {
        heading: 'Packets: data in small pieces',
        html: `
          <p>A video, a web page or an email is not sent as one long stream. It is chopped into <b>packets</b> of about 1,500 bytes, each labelled with where it came from and where it is going, like envelopes.</p>
          <ul>
            <li>Each packet finds its own way; routers pick the next step for each one.</li>
            <li>Packets can arrive out of order, or get lost; the receiving computer puts them back in order and asks again for missing ones (Lesson 3).</li>
            <li>Many people\'s packets share the same cables, taking turns, so no one hogs a line.</li>
          </ul>
          <p>This <b>packet switching</b> is what made the internet tough: if one cable or router fails, packets simply go another way. The old telephone network did the opposite, reserving a whole line for each call.</p>`
      },
      {
        heading: 'The internet is not the web',
        html: `
          <p>People use the two words as if they were the same, but they are not:</p>
          <table class="tbl">
            <tr><th></th><th>The internet</th><th>The World Wide Web</th></tr>
            <tr><td>What it is</td><td>The global network that moves packets</td><td>One service that runs on it: linked pages and apps, viewed in a browser</td></tr>
            <tr><td>Born</td><td>Grew from ARPANET (1969); TCP/IP adopted 1983</td><td>Invented by Tim Berners-Lee at CERN, 1989 to 1991</td></tr>
            <tr><td>Also carries</td><td>Email, video calls, online games, file sync, app data, streaming</td><td>Just web pages and web apps (HTTP, Lesson 4)</td></tr>
          </table>
          <p>A useful picture: the internet is the road network; the web is one kind of traffic on it, alongside email lorries and video-call buses.</p>`
      }
    ],
    mistakes: [
      'Thinking the internet and the web are the same thing.',
      'Picturing data crossing oceans by satellite; almost all of it goes through undersea fibre.',
      'Thinking a file travels as one piece rather than many packets.',
      'Believing one company owns or runs the internet.'
    ],
    recap: [
      'The internet is a network of networks, joined by routers and open protocols.',
      'It runs on copper, fibre, radio and undersea cables; ISPs connect you to it.',
      'Data travels as small labelled packets that find their own way.',
      'Packet switching routes around failures.',
      'The web is one service on the internet, alongside email, calls, games and more.'
    ],
    exercises: [
      {
        id: 'net-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Internet or web?',
        instructions: '<p>Is each thing the internet in general, or specifically the web?</p>',
        buckets: ['The web', 'Internet (not the web)'],
        items: [
          { text: 'Reading a news article in Chrome', bucket: 'The web', why: 'A web page in a browser.' },
          { text: 'A video call in a phone app', bucket: 'Internet (not the web)', why: 'Its own protocols, not web pages.' },
          { text: 'Your email app downloading new mail', bucket: 'Internet (not the web)', why: 'Email protocols (IMAP, SMTP).' },
          { text: 'Shopping on a site in Safari', bucket: 'The web', why: 'A web app.' },
          { text: 'An online game sending your moves', bucket: 'Internet (not the web)', why: 'Game protocols over the internet.' },
          { text: 'A Wikipedia link you click', bucket: 'The web', why: 'Linked pages: the web itself.' }
        ],
        hint: 'Is it pages in a browser?'
      },
      {
        id: 'net-est',
        kind: 'estimate',
        title: 'How many packets?',
        instructions: '<p>A 3 MB photo is sent over the internet in packets that each carry about 1,500 bytes of data. Roughly how many packets is that?</p>',
        answer: 2000,
        range: [1800, 2200],
        unit: 'packets',
        steps: ['3 MB ≈ 3,000,000 bytes.', '3,000,000 ÷ 1,500 = 2,000 packets.'],
        hint: 'Divide the size in bytes by the bytes per packet.'
      },
      {
        id: 'net-code',
        title: 'Reassemble the packets',
        instructions: `<p>Packets arrive as <code>{ seq, data }</code> in any order, sometimes with duplicates. Write <code>reassemble(packets, total)</code> that returns the full message (the data joined in <code>seq</code> order, numbered 0 to total − 1), or, if any are missing, <code>{ missing: [...] }</code> listing the missing sequence numbers in order.</p>`,
        starter: `function reassemble(packets, total) {
}

console.log(reassemble([{ seq: 2, data: 'lo!' }, { seq: 0, data: 'He' }, { seq: 1, data: 'l' }], 3));`,
        solution: `function reassemble(packets, total) {
  const got = {};
  for (const p of packets) got[p.seq] = p.data;
  const missing = [];
  for (let i = 0; i < total; i++) if (!(i in got)) missing.push(i);
  if (missing.length) return { missing };
  let out = '';
  for (let i = 0; i < total; i++) out += got[i];
  return out;
}

console.log(reassemble([{ seq: 2, data: 'lo!' }, { seq: 0, data: 'He' }, { seq: 1, data: 'l' }], 3));`,
        tests: `
          test('in order', () => assertEqual(reassemble([{ seq: 2, data: 'lo!' }, { seq: 0, data: 'He' }, { seq: 1, data: 'l' }], 3), 'Hello!'));
          test('duplicates', () => assertEqual(reassemble([{ seq: 0, data: 'a' }, { seq: 0, data: 'a' }, { seq: 1, data: 'b' }], 2), 'ab'));
          test('missing', () => assertEqual(JSON.stringify(reassemble([{ seq: 0, data: 'a' }, { seq: 3, data: 'd' }], 4)), '{"missing":[1,2]}'));
          test('empty message', () => assertEqual(reassemble([], 0), ''));
        `,
        hint: 'Put each packet in a slot by its seq number, then check for gaps.'
      }
    ],
    quiz: [
      { q: 'The internet is best described as…', options: ['One giant computer', 'A network of networks joined by routers', 'The same as the web', 'A satellite system'], answer: 1, explain: 'Tens of thousands of networks agree to connect.' },
      { q: 'How does most data cross the oceans?', options: ['Satellites', 'Undersea fibre-optic cables', 'Radio towers', 'Ships carrying hard drives'], answer: 1, explain: 'Hundreds of cables on the sea floor.' },
      { q: 'Why is data split into packets?', options: ['To make it bigger', 'So many users can share links and packets can route around failures', 'Because cables are short', 'For encryption'], answer: 1, explain: 'Packet switching.' },
      { q: 'A router\'s job is to…', options: ['Store web pages', 'Send each packet one step closer to its destination', 'Display websites', 'Charge your phone'], answer: 1, explain: 'The joints between networks.' },
      { q: 'Which is NOT part of the web?', options: ['A web page in Firefox', 'A video call app\'s audio', 'A web shop', 'A link between pages'], answer: 1, explain: 'It uses the internet but not the web.' }
    ],
    project: {
      id: 'net-project',
      kind: 'decision',
      title: 'Explain the internet to a grandparent',
      instructions: '<p>Your grandparent asks: "How does my message to you in Australia get there so fast, and who is in charge of the internet?" Write a short, friendly answer.</p>',
      prompts: [
        { label: 'How the message travels', rows: 4 },
        { label: 'Who is in charge', rows: 2 },
        { label: 'One everyday comparison', rows: 2 }
      ],
      checklist: [
        'Message split into small packets',
        'Through the home router, the ISP, and undersea cables',
        'Routers pass packets along step by step',
        'No single owner: many networks cooperating',
        'Plain words, no unexplained jargon'
      ],
      model: '<p><b>How:</b> your phone cuts the message into small numbered envelopes (packets). They go through your Wi-Fi to your internet company, then from network to network across a cable on the sea floor to Australia, where my phone puts them back together. Light in glass fibre is very fast, so it takes a fraction of a second.</p><p><b>Who:</b> nobody owns it all. Thousands of companies and organisations each run their own piece and agree to pass each other\'s envelopes along.</p><p><b>Comparison:</b> like the postal service, if every post office in the world agreed to forward each other\'s letters, and the letters travelled at the speed of light.</p>',
      hint: 'Use the envelope picture for packets.'
    }
  });
})();
