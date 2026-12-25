window.LESSONS.push({
  id: 'why-ipv6',
  title: 'Why a new address',
  summary: 'IPv4 ran out. How to read and shorten an IPv6 address.',
  sections: [
    {
      heading: 'Four billion were not enough',
      html: `
<p>IPv4 has about 4.3 billion addresses. That sounds like a lot, but there are more phones than that alone. The central pool was empty in 2011. Since then, companies buy old addresses from each other, and providers put many customers behind one address.</p>
<p><b>IPv6</b> has 128 bits instead of 32. That is a number with 39 digits: enough to give every device a real address of its own again. In 2026, about half of the people who visit Google already come over IPv6. Mobile networks lead, many offices follow slowly.</p>
`
    },
    {
      heading: 'How to read it',
      html: `
<p>An IPv6 address has eight groups of four hex digits, with colons between them:</p>
<p><code>2001:0db8:0000:0010:0000:0000:0000:0053</code></p>
<p>Nobody wants to type that. So there are two rules for shortening:</p>
<ol><li>In every group, <b>leave out zeros on the left</b>: <code>0db8</code> becomes <code>db8</code>, <code>0010</code> becomes <code>10</code>, <code>0000</code> becomes <code>0</code>.</li><li>Replace <b>one</b> chain of zero groups with <code>::</code>. Take the longest one. If two are the same length, take the first.</li></ol>
<p>The result is <code>2001:db8:0:10::53</code>. The <code>::</code> may appear only once. Otherwise, nobody would know how many zeros belong where.</p>
`,
      tip: 'Zeros on the right of a group count: <code>10</code> and <code>1</code> are different. And upper case or lower case doesn\'t matter, but lower case is the recommended way.'
    },
    {
      heading: 'Other things that are different',
      html: `
<ul><li>There is <b>no broadcast</b> any more. Multicast does that job.</li><li>A network almost always has the prefix <b>/64</b>. Subnetting becomes simple.</li><li>One network card has <b>several addresses</b> at once, and that is normal.</li><li>In a web address, square brackets go around it: <code>http://[2001:db8::80]:8080/</code>.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'why-ipv6-1',
      title: 'Which spelling is allowed?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Allowed', 'Not allowed'],
      items: [
      { text: '2001:db8::1', bucket: 'Allowed', why: 'Short and right.' },
      { text: '2001:db8:0:0:0:0:0:1', bucket: 'Allowed', why: 'Longer than necessary, but valid.' },
      { text: '::1', bucket: 'Allowed', why: 'Seven groups of zeros and a one: the loopback address.' },
      { text: 'fe80::1', bucket: 'Allowed', why: 'A link-local address.' },
      { text: '2001:db8::5::1', bucket: 'Not allowed', why: 'Two times ::. Nobody knows how the zeros are shared out.' },
      { text: '2001:db8:1:2:3:4:5', bucket: 'Not allowed', why: 'Only seven groups and no ::.' },
      { text: '2001:db8:0:1:0:0:0:g1', bucket: 'Not allowed', why: 'g isn\'t a hex digit.' }
    ]
    },
    {
      id: 'why-ipv6-2',
      title: 'Two spellings, one address',
      instructions: `<p>Give Ben the address <code>2001:0db8:0000:0010:0000:0000:0000:0020</code> with the prefix /64. Then ping it from Anna's laptop, written in its shortest form.</p>`,
      kind: 'net',
      net: `laptop anna 18,50 ip6=2001:db8:0:10::10/64
pc ben 82,50
anna -- ben`,
      open: 'ben',
      h: 230,
      capture: false,
      tab: 'settings',
      goals: [
      { t: 'Ben has the address', f: function (n, h) { return (/2001:db8:0:10::20\/64/.test(h.show('ben', 'ip addr'))); } },
      { t: 'You have pinged it in its shortest form', f: function (n, h) { return (h.ran('anna', /ping .*2001:db8:0:10::20\s*$/)); } },
      { t: 'Ben answers', f: function (n, h) { return (h.ping('anna', '2001:db8:0:10::20')); } }
    ],
      hint: 'Four zero groups next to each other become <code>::</code>. The single zero group in front of 10 stays as 0.',
      solution: `@set ben ip6=2001:0db8:0000:0010:0000:0000:0000:0020/64
@wait 5
@anna
ping -c 2 2001:db8:0:10::20`
    }
  ],
  quiz: [
    { q: 'What is the shortest spelling of 2001:0db8:0000:0000:00a0:0000:0000:0001?', options: ['2001:db8::a::1', '2001:db8::a0:0:0:1', '2001:db8:0:0:a0::1', '2001:db8::a:0:0:1'], answer: 1, explain: 'Both chains are the same length, so the first one is replaced. And the zero on the right of a0 has to stay.' },
    { q: 'How many bits does an IPv6 address have?', options: ['32', '64', '128', '256'], answer: 2, explain: 'Eight groups of 16 bits.' },
    { q: 'What replaces the broadcast in IPv6?', options: ['Nothing, everybody has to be asked one by one', 'Multicast', 'ARP', 'The default gateway'], answer: 1, explain: 'Only the devices that belong to a group have to listen.' }
  ],
  project:
  {
    id: 'why-ipv6-p',
    title: 'Convince the boss',
    instructions: `<p>Anna asks: "Our internet works. Why should we spend a single hour on IPv6?" Write her an honest answer of six to eight sentences. Name two real advantages, one disadvantage, and a sensible first step.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your answer', placeholder: 'Dear Anna, ...', rows: 4 }],
    checklist: ['At least two advantages that matter to a small company', 'An honest disadvantage', 'A first step that isn\'t expensive'],
    model: `<p>Dear Anna, today nothing breaks if we do nothing. But about half of all visitors on the internet already come with IPv6, mostly from their phones. For them, the way to our shop goes through big translation machines at their providers, and those are sometimes slow or overloaded. If our web shop also has an IPv6 address, these customers reach us directly. A second advantage: each of our machines can have its own real address, so remote maintenance doesn't need tricks with port forwarding.</p>
<p>The disadvantage: we have to run two versions side by side for years, and the firewall needs rules for both. If we forget the second one, we have a hole.</p>
<p>I suggest a small first step: our web host switches on IPv6 for the shop. That usually costs nothing and takes an hour. In the office, we only begin when the new router comes, and it has to support IPv6 anyway.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
