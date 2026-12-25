window.LESSONS.push({
  id: 'address-mask',
  title: 'Address and mask',
  summary: 'Network part, host part, and what the number after the slash means.',
  sections: [
    {
      heading: 'Two parts in one number',
      html: `
<p>An IPv4 address has 32 bits, written as four numbers from 0 to 255. It has two parts, like a phone number with an area code:</p>
<ul><li>The <b>network part</b> on the left is the same for everybody in the same network.</li><li>The <b>host part</b> on the right is different for every device.</li></ul>
<p>Where one part ends and the other begins, you can't see in the address itself. That is what the <b>mask</b> is for. The short way to write it is a slash with a number: <code>192.168.10.10/24</code> says that the first 24 bits are the network.</p>
`
    },
    {
      heading: 'Three ways to write the same thing',
      html: `
<div class="tbl"><table><tr><th>Prefix</th><th>Mask</th><th>Bits in the last number</th><th>Addresses</th></tr><tr><td>/24</td><td>255.255.255.0</td><td>0000 0000</td><td>256</td></tr><tr><td>/25</td><td>255.255.255.128</td><td>1000 0000</td><td>128</td></tr><tr><td>/26</td><td>255.255.255.192</td><td>1100 0000</td><td>64</td></tr><tr><td>/27</td><td>255.255.255.224</td><td>1110 0000</td><td>32</td></tr><tr><td>/28</td><td>255.255.255.240</td><td>1111 0000</td><td>16</td></tr><tr><td>/30</td><td>255.255.255.252</td><td>1111 1100</td><td>4</td></tr></table></div>
<p>One bit more in the network part cuts the network in half. One bit less doubles it. The ones always stand together on the left, so a mask byte can only be 0, 128, 192, 224, 240, 248, 252, 254 or 255.</p>
`
    },
    {
      heading: 'Two addresses are taken',
      html: `
<p>In every network, two addresses can't be given to a device:</p>
<ul><li>All host bits 0: the <b>network address</b>. It is the name of the network, for example <code>192.168.10.0</code>.</li><li>All host bits 1: the <b>broadcast address</b>. It means everybody here, for example <code>192.168.10.255</code>.</li></ul>
<p>So a /24 has 256 addresses, and 254 of them are usable.</p>
`,
      tip: 'Two exceptions. A /31 has only two addresses, and both may be used on a link between two routers. A /32 is one single address, often used for the loopback interface of a router.'
    }
  ],
  exercises: [
    {
      id: 'address-mask-1',
      title: 'One wrong mask',
      instructions: `<p>All three belong to the network 192.168.10.0/24. Anna reaches Ben, but Lena and Anna can't talk. Look at the addresses with their masks, find the mistake and correct it.</p>`,
      kind: 'net',
      net: `laptop anna 16,24 ip=192.168.10.10/24
pc ben 16,78 ip=192.168.10.20/24
switch sw1 50,50 host=SW1
laptop lena 84,50 ip=192.168.10.200/25
anna -- sw1:g0/1
ben -- sw1:g0/2
lena -- sw1:g0/3`,
      open: 'lena',
      h: 260,
      cap: 'lena',
      goals: [
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.10.20')); }, keep: true },
      { t: 'Anna and Lena reach each other', f: function (n, h) { return (h.ping('anna', '192.168.10.200')); } },
      { t: 'Lena keeps her address and uses the same mask as everybody', f: function (n, h) { return (/192\.168\.10\.200\/24/.test(h.show('lena', 'ip addr'))); } }
    ],
      hint: 'With /25, Lena\'s network goes from 192.168.10.128 to 192.168.10.255. Is Anna in there?',
      solution: `@set lena ip=192.168.10.200/24
@wait 5
@anna
ping -c 2 192.168.10.200`
    },
    {
      id: 'address-mask-2',
      title: 'Which address can a laptop have?',
      instructions: `<p>The network is 192.168.10.64/26. It goes from .64 to .127.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: '192.168.10.65', bucket: 'Yes', why: 'The first usable one.' },
      { text: '192.168.10.100', bucket: 'Yes', why: 'Somewhere in the middle.' },
      { text: '192.168.10.126', bucket: 'Yes', why: 'The last usable one.' },
      { text: '192.168.10.64', bucket: 'No', why: 'The network address.' },
      { text: '192.168.10.127', bucket: 'No', why: 'The broadcast address.' },
      { text: '192.168.10.130', bucket: 'No', why: 'This one belongs to the next network.' }
    ]
    }
  ],
  quiz: [
    { q: 'How many usable addresses does a /27 have?', options: ['32', '30', '27', '62'], answer: 1, explain: '5 host bits are 32 addresses. The network address and the broadcast address are taken.' },
    { q: 'Which mask is the same as /26?', options: ['255.255.255.128', '255.255.255.224', '255.255.255.192', '255.255.255.26'], answer: 2, explain: '24 plus 2 bits. Two ones on the left in the last byte are 128 + 64 = 192.' },
    { q: 'What is 192.168.10.255 in the network 192.168.10.0/24?', options: ['The address of the router', 'A normal address for a device', 'The broadcast address', 'The network address'], answer: 2, explain: 'All host bits are 1.' }
  ],
  project:
  {
    id: 'address-mask-p',
    title: 'Explain the mask to Anna',
    instructions: `<p>Anna asks: "My laptop shows 255.255.255.0 in the settings. What is that?" Answer her in four or five sentences, without binary numbers, with a comparison from everyday life. Then add for Ben, who wants to know exactly, what changes with 255.255.255.128.</p>`,
    kind: 'decision',
    prompts: [{ label: 'For Anna', placeholder: 'The mask says ...', rows: 4 }, { label: 'For Ben', placeholder: 'With 255.255.255.128 ...', rows: 4 }],
    checklist: ['It says what the mask is good for', 'It names the number of devices for both masks'],
    model: `<p><b>For Anna:</b> Your address has two parts, like a street and a house number. The mask tells the laptop where the street ends and the house number begins. With 255.255.255.0, the first three numbers are the street and the last one is the house number. So your laptop knows that everybody whose address starts with 192.168.10 lives in the same street, and it can go there directly. For everybody else, it uses the way out: the router.</p>
<p><b>For Ben:</b> 255.255.255.128 is /25. The street is cut in half: house numbers 0 to 127 are one street, 128 to 255 are another one. Each has 126 usable addresses instead of 254, and to get from one half to the other, you now need a router.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
