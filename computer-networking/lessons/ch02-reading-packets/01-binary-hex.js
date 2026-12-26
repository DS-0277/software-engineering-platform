window.LESSONS.push({
  id: 'binary-hex',
  title: 'Binary and hex for addresses',
  summary: 'Just enough number work to read masks and MAC addresses.',
  sections: [
    {
      heading: 'Why bother?',
      html: `
<p>Network devices compare addresses bit by bit. A mask such as <code>255.255.255.192</code> looks strange in decimal, but in binary you see at once what it does. You don't need to be fast at mental arithmetic. You need to know three things: what a bit is worth, how eight of them make a byte, and how hex writes them shorter.</p>
`
    },
    {
      heading: 'Eight bits, eight values',
      html: `
<p>A <b>bit</b> is 0 or 1. Eight bits are a <b>byte</b>, also called an <b>octet</b>. Each place is worth twice as much as the one to its right:</p>
<div class="tbl"><table><tr><th>128</th><th>64</th><th>32</th><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th></tr><tr><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></table></div>
<p>Add the values where a 1 stands: 128 + 64 = <b>192</b>. The smallest byte is 0, the largest is 255, because 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255.</p>
<p>The other way round, subtract from the left. For <b>172</b>: 128 fits (44 left), 64 doesn't, 32 fits (12 left), 16 doesn't, 8 fits (4 left), 4 fits (0 left). So 172 is <code>10101100</code>.</p>
`
    },
    {
      heading: 'Hex: half a byte per character',
      html: `
<p>Long rows of bits are hard to read, so people write them in <b>hexadecimal</b>, base 16. One hex digit stands for exactly four bits:</p>
<div class="tbl"><table><tr><th>Bits</th><th>0000</th><th>0001</th><th>0010</th><th>0100</th><th>1000</th><th>1001</th><th>1010</th><th>1011</th><th>1100</th><th>1101</th><th>1110</th><th>1111</th></tr><tr><td>Hex</td><td>0</td><td>1</td><td>2</td><td>4</td><td>8</td><td>9</td><td>a</td><td>b</td><td>c</td><td>d</td><td>e</td><td>f</td></tr><tr><td>Decimal</td><td>0</td><td>1</td><td>2</td><td>4</td><td>8</td><td>9</td><td>10</td><td>11</td><td>12</td><td>13</td><td>14</td><td>15</td></tr></table></div>
<p>Two hex digits make one byte. <code>c0</code> is 1100 0000, and that is 192 again. To say that a number is hex, people write <code>0x</code> in front: <code>0xc0</code>.</p>
`
    },
    {
      heading: 'Where you will meet them',
      html: `
<ul><li><b>IPv4 addresses</b> are four bytes in decimal: <code>192.168.1.10</code>.</li><li><b>MAC addresses</b> are six bytes in hex: <code>02:b1:00:00:10:01</code>.</li><li><b>IPv6 addresses</b> are 16 bytes in hex: <code>2001:db8:0:1::10</code>.</li><li><b>Masks</b> are a row of ones and then a row of zeros. In one byte, only these nine values are possible: 0, 128, 192, 224, 240, 248, 252, 254, 255. Learn them by heart, they come back all the time.</li></ul>
`,
      tip: 'The number of values doubles with every bit: 2, 4, 8, 16, 32, 64, 128, 256. With n bits you can count 2 to the power of n things.'
    }
  ],
  exercises: [
    {
      id: 'binary-hex-1',
      title: 'Which value belongs in a mask?',
      instructions: `<p>In a mask, all ones stand on the left and all zeros on the right. Which of these bytes can be part of a mask?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Can be in a mask', 'Can\'t be in a mask'],
      items: [
      { text: '192', bucket: 'Can be in a mask', why: '11000000' },
      { text: '240', bucket: 'Can be in a mask', why: '11110000' },
      { text: '254', bucket: 'Can be in a mask', why: '11111110' },
      { text: '168', bucket: 'Can\'t be in a mask', why: '10101000 has zeros between the ones.' },
      { text: '10', bucket: 'Can\'t be in a mask', why: '00001010 starts with zeros and then has ones.' },
      { text: '253', bucket: 'Can\'t be in a mask', why: '11111101 has a zero before the last one.' }
    ]
    },
    {
      id: 'binary-hex-2',
      title: 'What is 0x1f in decimal?',
      instructions: `<p>Take it apart: <code>1</code> is 0001 and <code>f</code> is 1111, so the byte is 00011111.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '15', why: 'That is only the f, the right half.' },
      { text: '16', why: 'That is only the 1, the left half. The f still has to be added.' },
      { text: '31', why: '16 + 15 = 31.' },
      { text: '115', why: 'Hex digits are not decimal digits written side by side.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is the binary number 11100000 in decimal?', options: ['192', '224', '240', '7'], answer: 1, explain: '128 + 64 + 32 = 224.' },
    { q: 'How many bits does one hex digit stand for?', options: ['2', '4', '8', '16'], answer: 1, explain: 'Four bits have 16 combinations, exactly as many as there are hex digits.' },
    { q: 'Which of these can\'t be a byte of an IPv4 address?', options: ['0', '255', '260', '17'], answer: 2, explain: 'Eight bits can\'t hold more than 255.' }
  ],
  project:
  {
    id: 'binary-hex-p',
    title: 'Find the byte',
    instructions: `<p>Anna's computer sends a ping to Ben's. Open the first <b>Echo request</b> in the packet list and look at the bytes on the right.</p>
<p>The IP address of Anna's computer is <code>192.168.1.10</code>. Work out these four numbers in hex, find them among the bytes, and answer the questions.</p>`,
    kind: 'net',
    net: `pc anna 20,50 ip=192.168.1.10/24
pc ben 80,50 ip=192.168.1.200/24
anna -- ben`,
    open: 'anna',
    h: 220,
    cap: 'anna',
    keep: true,
    play: `@anna
ping -c 1 192.168.1.200`,
    goals: [
    { t: 'You opened an echo request', f: function (n, h) { return (h.opened('icmp.type == 8')); } }
  ],
    ask: [
    { q: 'How is 192.168.1.10 written in hex?', options: [['<code>c0 a8 01 0a</code>', '192 is c0, 168 is a8, 1 is 01, 10 is 0a.'], ['<code>c0 a8 01 10</code>', '0x10 would be 16. Ten is 0a.'], ['<code>19 21 68 01 10</code>', 'Each decimal number has to be converted on its own: 192 is c0.']], answer: 0 },
    { q: 'And the last byte of Ben\'s address, 200?', options: [['<code>20</code>', '0x20 is 32.'], ['<code>c8</code>', '200 = 128 + 64 + 8, so 1100 1000, and that is c8.'], ['<code>c0</code>', 'That is 192.'], ['<code>d0</code>', 'That is 208.']], answer: 1 },
    { q: 'The packet has an IP field "Protocol" with the byte <code>01</code>. The byte <code>11</code> would mean UDP. Which decimal number is that?', options: [['3', 'That would be binary 11.'], ['11', 'The byte is written in hex.'], ['17', '1 × 16 + 1. UDP is protocol number 17.']], answer: 2 }
  ],
    hint: 'Click a field in the inspector, and its bytes light up on the right. "Source address" is in the Internet Protocol box.'
  }
});
