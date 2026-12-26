window.LESSONS.push({
  id: 'subnetting',
  title: 'Subnetting step by step',
  summary: 'First, last and broadcast address, block sizes, and a quick way without a calculator.',
  sections: [
    {
      heading: 'Four steps',
      html: `
<p>In which network is <code>172.16.45.77/27</code>? You could write down all bits. It is quicker with the <b>block size</b>:</p>
<ol><li>Find the byte in which the mask is neither 255 nor 0. For /27, it is the fourth one, and the mask there is 224.</li><li>Block size: 256 minus 224 is <b>32</b>. The networks begin at 0, 32, 64, 96, 128 and so on.</li><li>The number in the address is 77. The largest beginning that is not above it is <b>64</b>. So the network is <code>172.16.45.64/27</code>.</li><li>The next network begins at 96. One before it is the broadcast address: <code>.95</code>. What lies between can be used: <code>.65</code> to <code>.94</code>.</li></ol>
`
    },
    {
      heading: 'When the border is in the third byte',
      html: `
<p>It works the same way, only one byte further left. In which network is <code>10.20.45.200/20</code>?</p>
<ul><li>The mask is 255.255.<b>240</b>.0, so the block size is 16, in the third byte.</li><li>The beginnings are 0, 16, 32, 48 and so on. 45 lies in the block that begins at <b>32</b>.</li><li>Network: <code>10.20.32.0</code>. The next one is <code>10.20.48.0</code>, so the broadcast address is <code>10.20.47.255</code>.</li></ul>
<p>Everything behind the border is 0 in the network address and 255 in the broadcast address.</p>
`
    },
    {
      heading: 'How many, and how large?',
      html: `
<div class="tbl"><table><tr><th>Bits</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr><tr><td>Doubled</td><td>2</td><td>4</td><td>8</td><td>16</td><td>32</td><td>64</td><td>128</td><td>256</td></tr></table></div>
<ul><li><b>How many devices?</b> Count the host bits, look up the number and subtract 2. A /26 has 6 host bits: 64 minus 2 is 62.</li><li><b>How many networks?</b> Count the bits that you have added. If you cut a /24 into /27, you have added 3 bits: 8 networks.</li></ul>
`,
      tip: 'Learn one row by heart: /24 is 256, and then halve: /25 is 128, /26 is 64, /27 is 32, /28 is 16, /29 is 8, /30 is 4. The block size and the number of addresses in the last byte are the same.'
    }
  ],
  exercises: [
    {
      id: 'subnetting-1',
      title: 'The network of 192.168.7.130/26',
      instructions: `<p>In which network is this address?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '192.168.7.130/26', why: 'That is the device itself, not the beginning of a block.' },
      { text: '192.168.7.0/26', why: 'This block goes from 0 to 63.' },
      { text: '192.168.7.64/26', why: 'This block goes from 64 to 127.' },
      { text: '192.168.7.128/26', why: 'Block size 64. 130 lies between 128 and 191.' }
    ],
      answer: 3
    },
    {
      id: 'subnetting-2',
      title: 'In the right order',
      instructions: `<p>You want to know the broadcast address of 10.1.99.14/22. Put the steps in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The mask is 255.255.252.0, so the third byte is the interesting one', 'The block size is 256 - 252 = 4', '99 lies in the block that begins at 96', 'The next block begins at 100', 'The broadcast address is 10.1.99.255']
    },
    {
      id: 'subnetting-3',
      title: 'Four desks, four mistakes?',
      instructions: `<p>Tom has written the addresses by hand. Every pair of computers should be in the same network with a <b>/28</b> mask, but only one pair works. Without changing the mask, give the <b>right-hand</b> computer of the broken pairs an address in the same network as its partner.</p>`,
      kind: 'net',
      net: `pc a1 14,14 ip=10.8.0.20/28
pc a2 86,14 ip=10.8.0.30/28
pc b1 14,50 ip=10.8.0.45/28
pc b2 86,50 ip=10.8.0.50/28
pc c1 14,86 ip=10.8.0.97/28
pc c2 86,86 ip=10.8.0.94/28
a1 -- a2
b1 -- b2
c1 -- c2`,
      open: 'b2',
      h: 270,
      capture: false,
      tab: 'settings',
      goals: [
      { t: 'a1 and a2 reach each other', f: function (n, h) { return (h.ping('a1', h.dev('a2').set.ip.split('/')[0])); }, keep: true },
      { t: 'b1 and b2 reach each other', f: function (n, h) { return (h.ping('b1', h.dev('b2').set.ip.split('/')[0])); } },
      { t: 'c1 and c2 reach each other', f: function (n, h) { return (h.ping('c1', h.dev('c2').set.ip.split('/')[0])); } },
      { t: 'The masks are still /28, and the left-hand computers are unchanged', f: function (n, h) { return (['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].every((k) => /\/28$/.test(h.dev(k).set.ip)) && h.dev('b1').set.ip === '10.8.0.45/28' && h.dev('c1').set.ip === '10.8.0.97/28'); }, keep: true }
    ],
      hint: '/28 has a block size of 16: 0, 16, 32, 48, 64, 80, 96, 112. In which block is 45, and in which one is 97?',
      solution: `@set b2 ip=10.8.0.40/28
@set c2 ip=10.8.0.100/28
@wait 5`
    }
  ],
  quiz: [
    { q: 'What is the block size of a /29 in the last byte?', options: ['29', '8', '6', '16'], answer: 1, explain: 'The mask ends in 248. 256 minus 248 is 8.' },
    { q: 'What is the broadcast address of 192.168.1.96/28?', options: ['192.168.1.255', '192.168.1.112', '192.168.1.111', '192.168.1.127'], answer: 2, explain: 'The next block begins at 112. One before it is 111.' },
    { q: 'You cut a /24 into /28 networks. How many do you get?', options: ['4', '8', '28', '16'], answer: 3, explain: 'Four added bits. 2 to the power of 4 is 16.' }
  ],
  project:
  {
    id: 'subnetting-p',
    title: 'First and last',
    instructions: `<p>The office gets the network <b>172.20.4.64/26</b>. Set it up exactly like this:</p>
<ul><li>The router <code>g0/0</code> gets the <b>first</b> usable address.</li><li>The printer gets the <b>last</b> usable address.</li><li>Anna gets the <b>tenth</b> usable address.</li><li>All of them reach the server at <code>10.0.0.80</code>.</li></ul>`,
    kind: 'net',
    net: `laptop anna 12,24 label=Anna
printer lp 12,78 label=Printer
plain sw 38,50 label=Switch
router r1 64,50 g0/1=10.0.0.1/24 host=R1
server srv 90,50 ip=10.0.0.80/24 gw=10.0.0.1 label=Server
anna -- sw
lp -- sw
sw -- r1:g0/0
r1:g0/1 -- srv`,
    open: 'r1',
    h: 280,
    capture: false,
    goals: [
    { t: 'The router has the first address', f: function (n, h) { return (/GigabitEthernet0\/0\s+172\.20\.4\.65 /.test(h.show('r1', 'show ip interface brief')) && /255\.255\.255\.192/.test(h.show('r1', 'show running-config'))); } },
    { t: 'The printer has the last address', f: function (n, h) { return (h.dev('lp').set.ip === '172.20.4.126/26'); } },
    { t: 'Anna has the tenth address', f: function (n, h) { return (h.dev('anna').set.ip === '172.20.4.74/26'); } },
    { t: 'Anna and the printer reach the server', f: function (n, h) { return (h.ping('anna', '10.0.0.80') && h.ping('lp', '10.0.0.80')); } }
  ],
    hint: 'The block goes from 64 to 127. The first usable one is 65, so the tenth is 74.',
    solution: `@r1
configure terminal
interface g0/0
ip address 172.20.4.65 255.255.255.192
no shutdown
end
@set anna ip=172.20.4.74/26 gw=172.20.4.65
@set lp ip=172.20.4.126/26 gw=172.20.4.65
@wait 5`
  }
});
