window.LESSONS.push({
  id: 'subnet-drill',
  title: 'Subnetting drill',
  summary: 'Endless practice questions, with the working shown.',
  sections: [
    {
      heading: 'Practice beats talent',
      html: `
<p>Nobody is born with subnetting. It is like the times tables: ten minutes a day for a week, and then it stays. Begin without the clock. When you get ten in a row, switch to the harder level. When that works too, switch the clock on.</p>
`
    },
    {
      heading: 'A trick for the exam',
      html: `
<p>Write this small table on your note paper before the first question. After that, you only read from it.</p>
<div class="tbl"><table><tr><th>Prefix</th><th>/25 /17 /9</th><th>/26 /18 /10</th><th>/27 /19 /11</th><th>/28 /20 /12</th><th>/29 /21 /13</th><th>/30 /22 /14</th><th>/31 /23 /15</th><th>/32 /24 /16</th></tr><tr><td>Mask</td><td>128</td><td>192</td><td>224</td><td>240</td><td>248</td><td>252</td><td>254</td><td>255</td></tr><tr><td>Block size</td><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td></tr></table></div>
<p>Prefixes under each other have the same mask byte and the same block size. Only the place moves: fourth, third or second byte.</p>
`,
      tip: 'Read the question twice. "How many addresses" and "how many usable addresses" are two different questions.'
    }
  ],
  exercises: [
    {
      id: 'subnet-drill-1',
      title: 'In the same network, or not?',
      instructions: `<p>Decide with the block size.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Same network', 'Different networks'],
      items: [
      { text: '10.1.1.10/28 and 10.1.1.14/28', bucket: 'Same network', why: 'Both in the block from 0 to 15.' },
      { text: '192.168.4.1/23 and 192.168.5.200/23', bucket: 'Same network', why: 'The block goes from 4.0 to 5.255.' },
      { text: '172.16.0.1/12 and 172.30.9.9/12', bucket: 'Same network', why: 'The block goes from 172.16 to 172.31.' },
      { text: '10.1.1.15/28 and 10.1.1.16/28', bucket: 'Different networks', why: 'A border runs between 15 and 16.' },
      { text: '192.168.5.1/23 and 192.168.6.1/23', bucket: 'Different networks', why: '5 belongs to the block from 4 to 5, and 6 begins a new one.' },
      { text: '10.0.0.60/27 and 10.0.0.70/27', bucket: 'Different networks', why: '32 to 63, and 64 to 95.' }
    ]
    },
    {
      id: 'subnet-drill-2',
      title: 'Exam question',
      instructions: `<p>You need at least 500 addresses for devices in one network. Which mask do you take, without wasting space?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '255.255.255.128', why: 'Only 126.' },
      { text: '255.255.255.0', why: 'Only 254 usable addresses.' },
      { text: '255.255.254.0', why: '/23 has 9 host bits: 512 minus 2 is 510.' },
      { text: '255.255.252.0', why: '1,022 would be enough too, but it is twice as large as necessary.' }
    ],
      answer: 2
    },
    {
      id: 'subnet-drill-3',
      title: 'From small to large',
      instructions: `<p>Put the networks in order, the smallest first.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['10.0.0.0/30', '255.255.255.240', '192.168.1.0/27', '255.255.255.128', '172.16.0.0/22', '255.255.0.0']
    }
  ],
  quiz: [
    { q: 'What is the network address of 10.5.77.9/18?', options: ['10.5.77.0', '10.5.64.0', '10.5.0.0', '10.5.72.0'], answer: 1, explain: 'The mask is 255.255.192.0, block size 64 in the third byte. 77 lies in the block from 64 to 127.' },
    { q: 'Which is the last usable address in 192.168.20.64/27?', options: ['192.168.20.95', '192.168.20.96', '192.168.20.93', '192.168.20.94'], answer: 3, explain: 'The next block begins at 96, the broadcast address is 95, and one before that is 94.' },
    { q: 'How many /30 networks fit into a /26?', options: ['16', '4', '8', '64'], answer: 0, explain: 'Four added bits.' }
  ],
  project:
  {
    id: 'subnet-drill-p',
    title: 'The big address test',
    instructions: `<p>A new branch with three networks and one router. You only have this note:</p>
<ul><li>Office: <code>10.60.0.0/23</code>. The router gets the <b>last</b> usable address, Lena the <b>first</b>.</li><li>Workshop: the <b>second</b> /27 of <code>10.60.2.0/24</code>. The router gets the first usable address, Ben the last one.</li><li>Server room: the <b>last</b> /29 of <code>10.60.3.0/24</code>. The router gets the first usable address, the server the second one.</li></ul>`,
    kind: 'net',
    net: `laptop lena 10,16 label=Lena
pc ben 10,84 label=Ben
router r1 50,50 host=R1
server srv 90,50 label=Server
lena -- r1:g0/0
ben -- r1:g0/1
r1:g0/2 -- srv`,
    open: 'r1',
    h: 290,
    capture: false,
    goals: [
    { t: 'Office: 10.60.1.254 on the router and 10.60.0.1 for Lena', f: function (n, h) { return (/10\.60\.1\.254 255\.255\.254\.0/.test(h.show('r1', 'show running-config')) && h.dev('lena').set.ip === '10.60.0.1/23'); } },
    { t: 'Workshop: router and Ben are right', f: function (n, h) { return (/10\.60\.2\.33 255\.255\.255\.224/.test(h.show('r1', 'show running-config')) && h.dev('ben').set.ip === '10.60.2.62/27'); } },
    { t: 'Server room: router and server are right', f: function (n, h) { return (/10\.60\.3\.249 255\.255\.255\.248/.test(h.show('r1', 'show running-config')) && h.dev('srv').set.ip === '10.60.3.250/29'); } },
    { t: 'Everybody reaches everybody', f: function (n, h) { return (h.ping('lena', '10.60.2.62') && h.ping('ben', '10.60.3.250') && h.ping('srv', '10.60.0.1')); } }
  ],
    hint: '/23 has the mask 255.255.254.0 and covers 10.60.0.0 to 10.60.1.255. The /27 blocks begin at 0, 32, 64. The last /29 begins at 248.',
    solution: `@r1
configure terminal
interface g0/0
ip address 10.60.1.254 255.255.254.0
no shutdown
interface g0/1
ip address 10.60.2.33 255.255.255.224
no shutdown
interface g0/2
ip address 10.60.3.249 255.255.255.248
no shutdown
end
@set lena ip=10.60.0.1/23 gw=10.60.1.254
@set ben ip=10.60.2.62/27 gw=10.60.2.33
@set srv ip=10.60.3.250/29 gw=10.60.3.249
@wait 5`
  }
});
