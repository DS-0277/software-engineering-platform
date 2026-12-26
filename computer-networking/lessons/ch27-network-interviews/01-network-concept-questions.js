window.LESSONS.push({
  id: 'network-concept-questions',
  title: 'Concept questions',
  summary: 'From "What happens when I open a web page?" to BGP. Good answers are short and have an example.',
  sections: [
    {
      heading: 'What is really being asked',
      html: `
<p>"What is the difference between TCP and UDP?" Everybody has learned this by heart. So the interviewer isn't interested in the definition, but in three things: have you <b>used</b> it, do you know <b>when you wouldn't take it</b>, and can you <b>explain</b> it to somebody who isn't a specialist?</p>
<p>A good answer has four parts and takes about a minute:</p>
<ol><li><b>The core</b>, in one sentence.</li><li><b>How it works</b>, in two or three sentences.</li><li><b>An example</b> that you have seen yourself. Labs count.</li><li><b>The limit</b>: where does it stop helping?</li></ol>
`,
      examples: [
        { caption: 'An example: "What is a VLAN?"', noRun: true, lang: 'text', code: `Core:     Several separate networks on one switch.
How:      Every port belongs to a network. Between switches, each
          frame carries a small tag with the number.
Example:  In my last project, guests and office shared one access
          point. Guests were in VLAN 50 and never saw the printer.
Limit:    A VLAN separates, it doesn't filter. As soon as a router
          connects both, you need a rule there.` }
      ]
    },
    {
      heading: 'The most famous question of all',
      html: `
<p>"What happens when you type an address and press Enter?" It is asked so often because everybody can say something about it, and nobody everything. Tell it as a journey, and stop at the points you know best.</p>
`
    },
    {
      heading: 'If you don\'t know the answer',
      html: `
<p>That happens to everybody. Guessing with confidence is what loses you the job. Better:</p>
<ul><li>"I haven't used that yet. From the name, I would expect that …"</li><li>"I know it from OSPF. With BGP, I would look it up under …"</li><li>"I don't know. I would find out with a capture: …"</li></ul>
`,
      tip: 'Practise <b>aloud</b>. An answer that sounds fine in your head often falls apart in the second sentence as soon as you speak it. Record yourself once. It is unpleasant, and it works.'
    }
  ],
  exercises: [
    {
      id: 'network-concept-questions-1',
      title: '"What happens when I open https://shop.birch.example?"',
      instructions: `<p>Bring the journey into the right order. The laptop has just been switched on.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The laptop gets an address, a gateway and a DNS server (DHCP)', 'It asks for the address of the name (DNS)', 'It looks for the MAC address of the gateway (ARP)', 'A connection is set up (TCP, or QUIC)', 'Both agree on keys, and the certificate is checked (TLS)', 'The browser asks for the page (HTTP)', 'The connection is closed, and the next page asks again']
    },
    {
      id: 'network-concept-questions-2',
      title: 'Strong or weak?',
      instructions: `<p>Sentences from real interviews. Which of them make a good impression?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Strong', 'Weak'],
      items: [
      { text: '"UDP, because a late word in a call is worth nothing."', bucket: 'Strong', why: 'A reason with an example, in ten words.' },
      { text: '"I haven\'t configured BGP at work, only in a lab with two providers."', bucket: 'Strong', why: 'Honest, and shows what there is.' },
      { text: '"A bigger subnet would work, but then broadcasts reach everybody."', bucket: 'Strong', why: 'Names the price.' },
      { text: '"TCP is better than UDP."', bucket: 'Weak', why: 'Better for what?' },
      { text: '"The network was slow, so I restarted the switch."', bucket: 'Weak', why: 'Without a look at a single number.' },
      { text: '"I know all seven layers by heart."', bucket: 'Weak', why: 'That\'s nice. And what do you do with them?' }
    ]
    }
  ],
  quiz: [
    { q: 'What makes the biggest difference in an answer to a concept question?', options: ['That it is as long as possible', 'That it contains all the RFC numbers', 'An example of your own, and a limit', 'That it is spoken fast'], answer: 2, explain: 'Definitions can be looked up. Experience and judgement can\'t.' },
    { q: 'You are asked about a protocol that you don\'t know. What is the best answer?', options: ['Quickly change the subject', 'Invent something that sounds plausible', '"I don\'t know it. I would find out like this: …"', '"Nobody uses that any more"'], answer: 2, explain: 'That is exactly what your day at work will look like: not knowing, and knowing how to find out.' },
    { q: '"What happens when I open a web page?" Which start is the best?', options: ['"First, there are seven layers …"', '"The computer has a name and needs an address, so it asks DNS …"', '"That depends"', '"The browser shows the page"'], answer: 1, explain: 'Tell it as a journey. The layers then come by themselves, each in its place.' }
  ],
  project:
  {
    id: 'network-concept-questions-p',
    title: 'Your three stories',
    instructions: `<p>In almost every interview: "Tell me about a problem that you solved." Prepare three stories. Faults from this course count, as long as you say that it was a lab.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The situation, in two sentences', placeholder: 'Who was affected, and what did they notice?', rows: 4 }, { label: 'What did you do, in order?', placeholder: 'First … then … that ruled out …', rows: 4 }, { label: 'What was the cause, and how did you prove it?', placeholder: 'With a number or a line of output', rows: 4 }, { label: 'What would you do differently today?', placeholder: 'One sentence', rows: 4 }],
    checklist: ['The story takes less than two minutes, spoken aloud', 'It says "I", not "we", where I did something myself', 'It contains one number'],
    model: `<p><b>Situation:</b> In the lab, a company couldn't send emails with attachments to its second site. Small ones worked, and everybody suspected the mail server.</p>
<p><b>What I did:</b> First I repeated it: 1 KB works, 5 MB doesn't. Then I tested the way with pings that may not be cut up. Up to 1,372 bytes they arrived, larger ones vanished.</p>
<p><b>Cause:</b> The tunnel only carries 1,400 bytes, and a filter threw away the messages "too big". I saw in the capture that the same segment was sent five times.</p>
<p><b>Today:</b> I would test the packet size within the first five minutes, whenever "small works, big doesn't".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
