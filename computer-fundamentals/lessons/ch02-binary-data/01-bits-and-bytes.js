(function () {
  var flags = `const BOLD = 1, ITALIC = 2, UNDERLINE = 4, STRIKE = 8;   // one bit each: 0001, 0010, 0100, 1000

function packFlags(style) {
  let byte = 0;
  if (style.bold) byte |= BOLD;            // |= switches that bit on
  if (style.italic) byte |= ITALIC;
  if (style.underline) byte |= UNDERLINE;
  if (style.strike) byte |= STRIKE;
  return byte;
}

function unpackFlags(byte) {
  return {
    bold: (byte & BOLD) !== 0,               // & keeps only that bit
    italic: (byte & ITALIC) !== 0,
    underline: (byte & UNDERLINE) !== 0,
    strike: (byte & STRIKE) !== 0
  };
}`;

  window.LESSONS.push({
    id: 'bits-and-bytes',
    title: 'Bits and Bytes',
    summary: 'Why computers use only two states, what a bit and a byte are, how many patterns n bits can make, what "64-bit" means, how to count in binary with place values, and why the same byte can mean a number, a letter or a colour.',
    sections: [
      {
        heading: 'Why only two states?',
        html: `
          <p>Deep down, a computer stores everything as switches that are either <b>off</b> or <b>on</b>. We write these two states as <b>0</b> and <b>1</b>. Why not ten states, like our ten digits?</p>
          <ul>
            <li><b>Reliability.</b> A wire is never at exactly the right voltage: there is always some electrical noise. Telling "low" from "high" is easy even when the signal is a bit off. Telling ten close levels apart would cause constant mistakes.</li>
            <li><b>Simple, tiny, fast parts.</b> A transistor used as an on/off switch can be made incredibly small and switch billions of times a second (Chapter 3).</li>
            <li><b>Logic.</b> Two states map perfectly onto true and false, so the same circuits can do arithmetic and make decisions.</li>
          </ul>
          <p>The same idea appears everywhere data is stored: a tiny magnetic region pointing one way or the other on a hard drive, a little trapped charge (or not) in an SSD cell, a pit or flat spot on a DVD, light on or off in a fibre-optic cable.</p>`
      },
      {
        heading: 'Bits and patterns',
        html: `
          <p>One 0-or-1 is a <b>bit</b> (short for <i>binary digit</i>). One bit can only say two things: yes or no, on or off. Put bits side by side and the number of possible patterns <b>doubles</b> with every bit you add:</p>
          <table class="tbl">
            <tr><th>Bits</th><th>Patterns</th><th>Enough for…</th></tr>
            <tr><td>1</td><td>2</td><td>yes or no</td></tr>
            <tr><td>2</td><td>4</td><td>the four seasons</td></tr>
            <tr><td>3</td><td>8</td><td>the days of the week (with one spare)</td></tr>
            <tr><td>8</td><td>256</td><td>every English letter, digit and symbol, with room left over</td></tr>
            <tr><td>16</td><td>65,536</td><td>sound samples on a CD</td></tr>
            <tr><td>24</td><td>16,777,216</td><td>colours on a normal screen</td></tr>
            <tr><td>32</td><td>about 4.3 billion</td><td>IPv4 addresses (not quite enough any more!)</td></tr>
            <tr><td>64</td><td>about 18 quintillion</td><td>memory addresses in a modern computer</td></tr>
          </table>
          <p>The rule is simple: <b>n bits make 2<sup>n</sup> patterns</b>. Going the other way, to give every one of <i>k</i> things its own pattern, you need enough bits that 2<sup>n</sup> ≥ k. For 26 letters, 4 bits (16) is not enough but 5 bits (32) is.</p>`,
        examples: [
          {
            code: `for (const n of [1, 2, 3, 8, 16, 32]) console.log(n + ' bits:', 2 ** n, 'patterns');

// how many bits to give 26 letters each its own pattern?
console.log(Math.ceil(Math.log2(26)), 'bits');`
          }
        ]
      },
      {
        heading: 'Bytes and words',
        html: `
          <ul>
            <li>A <b>byte</b> is <b>8 bits</b>: 256 patterns. It is the smallest piece of memory with its own address, and the unit for file sizes. (Half a byte, 4 bits, is sometimes called a <b>nibble</b>.)</li>
            <li>A <b>word</b> is the amount of data a CPU naturally works with in one go, usually 32 or 64 bits on today's computers.</li>
          </ul>
          <p>When a computer is called <b>64-bit</b>, it means its registers hold 64 bits and it can use 64-bit memory addresses. A 32-bit system can only number 2<sup>32</sup> bytes, which is 4 GB: that is why old 32-bit Windows could not use more than about 4 GB of RAM. A 64-bit system can, in theory, address 16 billion GB.</p>`,
        tip: 'Small b means bits, big B means bytes. 100 Mb (megabits) is only 12.5 MB (megabytes). The next lesson is all about units.'
      },
      {
        heading: 'Counting in binary',
        html: `
          <p>Our everyday numbers use ten digits, and each place is worth ten times the one to its right: ones, tens, hundreds. Binary works the same way with two digits, and each place is worth <b>twice</b> the one to its right:</p>
          <pre class="code-block">place value:  128  64  32  16   8   4   2   1
bits:           0   1   0   0   1   1   0   1
value:          64 + 8 + 4 + 1 = 77</pre>
          <p>To read a binary number, add up the place values where there is a 1. The largest 8-bit number is <code>11111111</code> = 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = <b>255</b>, and the smallest is 0, so a byte holds 0 to 255. Counting up looks like this: 0, 1, 10, 11, 100, 101, 110, 111, 1000…</p>
          <p>Flip the switches in the widget below to get a feel for it. Try to make 42, 100 and 255.</p>`
      },
      {
        heading: 'Bits mean whatever we agree',
        html: `
          <p>Here is the surprising part: a byte has no meaning on its own. The byte <code>01000001</code> could be:</p>
          <ul>
            <li>the number <b>65</b>,</li>
            <li>the letter <b>"A"</b> (in the ASCII and UTF-8 text codes),</li>
            <li>a fairly dark grey pixel (65 out of 255 brightness),</li>
            <li>part of an instruction for the CPU, or part of a sound sample.</li>
          </ul>
          <p>What it means depends entirely on how a program <b>chooses to read it</b>. That is why a file's type matters: open a photo in a text editor and you see gibberish, because the editor reads picture bytes as letters. The rest of this chapter is about these agreements, called <b>encodings</b>, for numbers, text, images and sound.</p>
          <p>Programs also pack several yes/no settings into the bits of one byte, called <b>bit flags</b>. File permissions, font styles and hardware registers all do this.</p>`,
        examples: [
          {
            code: flags + `

const b = packFlags({ bold: true, underline: true });
console.log(b, b.toString(2).padStart(8, '0'));   // 5 = 00000101
console.log(unpackFlags(b));`
          }
        ]
      }
    ],
    mistakes: [
      'Mixing up bits (b) and bytes (B): a byte is 8 bits.',
      'Thinking 8 bits can count to 256: they make 256 patterns, so the largest value is 255 (because 0 is one of them).',
      'Reading binary from the left with the wrong place values: the rightmost bit is worth 1.',
      'Assuming a byte "is" a letter or a number: meaning comes from the encoding the program uses.'
    ],
    recap: [
      'Computers use two states because they are reliable, tiny and fast to switch.',
      'A bit is a 0 or 1; n bits make 2ⁿ patterns.',
      'A byte is 8 bits (0 to 255); a word is what the CPU handles at once (32 or 64 bits).',
      'Binary place values double: 1, 2, 4, 8, 16, 32, 64, 128.',
      'The same bits can mean a number, a letter or a colour: the encoding decides. Bit flags pack yes/no settings into one byte.'
    ],
    exercises: [
      {
        id: 'bb-read',
        kind: 'estimate',
        title: 'Read a byte',
        instructions: '<p>What is the binary number <code>10110010</code> in ordinary decimal?</p>',
        answer: 178,
        range: [178, 178],
        unit: '',
        steps: '128 + 32 + 16 + 2 = <b>178</b>.',
        hint: 'Write the place values 128 64 32 16 8 4 2 1 above the bits and add the ones with a 1.'
      },
      {
        id: 'bb-bits',
        kind: 'scenario',
        type: 'choice',
        title: 'How many bits?',
        instructions: '<p>A school wants to give each of its 1,500 students a different ID made of bits. What is the smallest number of bits that works?</p>',
        options: [
          { text: '10 bits', why: '2¹⁰ = 1,024: not enough for 1,500.' },
          { text: '11 bits', why: 'Yes. 2¹¹ = 2,048, which covers 1,500.' },
          { text: '16 bits', why: 'Works, but more than needed.' },
          { text: '1,500 bits', why: 'Far too many: each extra bit doubles the patterns.' }
        ],
        answer: 1,
        hint: 'Find the first power of 2 at or above 1,500.'
      },
      {
        id: 'bb-code',
        title: 'Patterns and bits',
        instructions: `<p>Write two small functions:</p>
          <ul>
            <li><code>patterns(n)</code>: how many different patterns <code>n</code> bits can make.</li>
            <li><code>bitsNeeded(k)</code>: the smallest number of bits that gives <code>k</code> things a pattern each. (For <code>k</code> of 1, return 0: one thing needs no bits at all.)</li>
          </ul>`,
        starter: `function patterns(n) {
}

function bitsNeeded(k) {
}

console.log(patterns(8), bitsNeeded(26));`,
        solution: `function patterns(n) {
  return 2 ** n;
}

function bitsNeeded(k) {
  let bits = 0;
  while (2 ** bits < k) bits++;
  return bits;
}

console.log(patterns(8), bitsNeeded(26));`,
        tests: `
          test('8 bits', () => assertEqual(patterns(8), 256));
          test('1 bit', () => assertEqual(patterns(1), 2));
          test('24 bits of colour', () => assertEqual(patterns(24), 16777216));
          test('26 letters need 5 bits', () => assertEqual(bitsNeeded(26), 5));
          test('exactly 256 things need 8 bits', () => assertEqual(bitsNeeded(256), 8));
          test('257 things need 9 bits', () => assertEqual(bitsNeeded(257), 9));
          test('one thing needs none', () => assertEqual(bitsNeeded(1), 0));
        `,
        hint: 'Keep doubling until you reach k: count how many doublings that took.'
      }
    ],
    quiz: [
      { q: 'How many bits are in a byte?', options: ['4', '8', '10', '16'], answer: 1, explain: 'A byte is 8 bits.' },
      { q: 'How many patterns can 5 bits make?', options: ['10', '25', '32', '64'], answer: 2, explain: '2⁵ = 32.' },
      { q: 'What is the largest number one byte can hold (with no sign)?', options: ['128', '255', '256', '1,000'], answer: 1, explain: '11111111 = 255.' },
      { q: 'What is 00001010 in decimal?', options: ['10', '2', '1010', '5'], answer: 0, explain: '8 + 2 = 10.' },
      { q: 'Why did 32-bit Windows top out around 4 GB of RAM?', options: ['RAM was expensive', '32-bit addresses can only number 2³² bytes = 4 GB', 'Windows was slow', 'The CPU had 4 cores'], answer: 1, explain: '64-bit addresses removed the limit.' },
      { q: 'The byte 01000001 is…', options: ['Always the letter A', 'Always 65', 'Whatever the program reading it decides: 65, "A", a grey pixel…', 'An error'], answer: 2, explain: 'Meaning comes from the encoding.' }
    ],
    project: {
      id: 'bb-project',
      title: 'Font styles in one byte',
      instructions: `<p>A text editor stores each word's style in a single byte, using one bit per style: bold = 1 (<code>0001</code>), italic = 2 (<code>0010</code>), underline = 4 (<code>0100</code>), strikethrough = 8 (<code>1000</code>).</p>
        <ul>
          <li><code>packFlags(style)</code> takes an object such as <code>{ bold: true, underline: true }</code> (missing keys mean false) and returns the byte as a number (here 5).</li>
          <li><code>unpackFlags(byte)</code> does the reverse and returns <code>{ bold, italic, underline, strike }</code> with true or false for each.</li>
        </ul>
        <p>Use the bitwise operators: <code>byte | 4</code> switches bit "4" on, and <code>(byte &amp; 4) !== 0</code> tests whether it is on.</p>`,
      starter: `const BOLD = 1, ITALIC = 2, UNDERLINE = 4, STRIKE = 8;

function packFlags(style) {
  let byte = 0;
  return byte;
}

function unpackFlags(byte) {
}

console.log(packFlags({ bold: true, underline: true }));
console.log(unpackFlags(10));`,
      solution: flags + `

console.log(packFlags({ bold: true, underline: true }));
console.log(unpackFlags(10));`,
      tests: `
        test('bold + underline = 5', () => assertEqual(packFlags({ bold: true, underline: true }), 5));
        test('nothing = 0', () => assertEqual(packFlags({}), 0));
        test('everything = 15', () => assertEqual(packFlags({ bold: true, italic: true, underline: true, strike: true }), 15));
        test('false values are off', () => assertEqual(packFlags({ bold: false, italic: true }), 2));
        test('unpack 10 = italic + strike', () => { const s = unpackFlags(10); assert(s.italic && s.strike && !s.bold && !s.underline, JSON.stringify(s)); });
        test('round trip', () => { for (let b = 0; b < 16; b++) assertEqual(packFlags(unpackFlags(b)), b); });
      `,
      hint: 'In packFlags: if (style.bold) byte |= BOLD; and so on. In unpackFlags: bold: (byte & BOLD) !== 0.'
    }
  });
})();
