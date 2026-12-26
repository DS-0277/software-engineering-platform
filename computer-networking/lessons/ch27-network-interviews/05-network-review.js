window.LESSONS.push({
  id: 'network-review',
  title: 'Review and final exam',
  summary: 'The whole course on one page, a look for gaps, and 100 questions.',
  sections: [
    {
      heading: 'The whole course in twelve sentences',
      html: `
<ol><li>Data travels in packets, and every layer only packs in the one above it (Chapters 1, 2).</li><li>Light, copper and radio carry bits. When something is broken, begin here (3, 6).</li><li>A switch learns who sits where, and VLANs make several networks out of one (4, 5).</li><li>The mask says who is near. Everybody else is reached through the gateway (7, 8).</li><li>DHCP gives out addresses, NAT translates them, and ICMP tells what went wrong (9).</li><li>Routers choose the longest match, OSPF knows the map, BGP knows the neighbours' promises (10 to 12).</li><li>TCP delivers everything in order, UDP immediately, QUIC a bit of both (13 to 15).</li><li>DNS turns names into addresses, TLS turns strangers into partners (16, 17).</li><li>HTTP asks, proxies share out, CDNs shorten the way (18).</li><li>What isn't permitted is forbidden, and a tunnel carries your network through other people's (20, 21).</li><li>Whether an office, a cloud or a satellite: the same ideas, other sizes (22, 23).</li><li>Write down how it should be, let programs compare, and search in halves (24 to 26).</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p>There are <b>100 questions</b> from Chapters 1 to 25. Afterwards you see for <b>each chapter</b> how many you had right, with links to those worth another look.</p>
<ul><li>Take your time: about an hour.</li><li>Read the explanation after each question, also when you were right.</li><li>80 out of 100 is a very good result. Under 60? Look at the weak chapters, and try again in a week.</li></ul>
<p>You will find the exam in the list on the left, at the very bottom.</p>
`,
      tip: 'Don\'t take the exam directly after learning. After a night\'s sleep, it shows what has really stayed.'
    }
  ],
  exercises: [
    {
      id: 'network-review-1',
      title: 'Which layer is it?',
      instructions: `<p>One last time: where would you begin to search?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Cable and radio', 'Addresses and ways', 'Names and programs'],
      items: [
      { text: 'No light at the port, on either side', bucket: 'Cable and radio', why: 'Nothing above can work without it.' },
      { text: 'CRC errors go up by the hour', bucket: 'Cable and radio', why: 'Frames arrive damaged.' },
      { text: 'Ping to the gateway works, to the outside it doesn\'t', bucket: 'Addresses and ways', why: 'Routing, NAT or a filter behind the gateway.' },
      { text: 'The address begins with 169.254', bucket: 'Addresses and ways', why: 'DHCP didn\'t answer.' },
      { text: 'ping 192.0.2.80 works, ping www.example doesn\'t', bucket: 'Names and programs', why: 'The name isn\'t found.' },
      { text: '"Connection refused" at port 443', bucket: 'Names and programs', why: 'The computer is there, but no program is listening.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which skill remains when all the devices have been replaced?', options: ['Commands learned by heart', 'Knowing the way of a packet, and searching for the station where it stops', 'The names of the products', 'Port numbers up to 65535'], answer: 1, explain: 'The way hasn\'t changed for forty years. The commands are different for every vendor.' },
    { q: 'What do you do with a chapter that is weak after the exam?', options: ['Ignore it', 'Repeat its labs, and try again a few days later', 'Read the summary ten times', 'Start the course from the beginning'], answer: 1, explain: 'Doing it yourself brings more than reading.' },
    { q: '"The network is down!" What is your first sentence from now on?', options: ['"It\'s always the DNS."', '"Restart it."', '"What exactly doesn\'t work, and for whom?"', '"That\'s not my job."'], answer: 2, explain: 'And then: one guess, one test, one step further.' }
  ],
  project:
  {
    id: 'network-review-p',
    title: 'What stays with you?',
    instructions: `<p>Four short answers. In half a year, you will be glad that you wrote them down.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What was the most surprising thing? |', placeholder: '', rows: 4 }, { label: 'What will you use first?', placeholder: 'This week, at home or at work', rows: 4 }, { label: 'What do you still not understand?', placeholder: 'And which lesson might help', rows: 4 }, { label: 'Your next project', placeholder: 'A lab, a tool, a tidy cupboard, and a date', rows: 4 }],
    checklist: ['The project fits into four evenings', 'Somebody else could understand it from my notes'],
    model: `<p><b>Surprising:</b> That a switch simply sends to everybody when it doesn't know somebody. And that this is enough to run half the world.</p>
<p><b>First:</b> A guests' Wi-Fi at home, and a look at which devices are really in my network.</p>
<p><b>Not understood:</b> Why MTU problems only hit big downloads. Lesson 9.6, once more.</p>
<p><b>Project:</b> The three sites from Chapter 26 in Containerlab, with a drawing and a plan of the addresses. Until 31 January.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
