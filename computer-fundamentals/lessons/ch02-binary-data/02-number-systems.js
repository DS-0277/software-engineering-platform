(function () {
  var conv = `const DIGITS = '0123456789abcdef';

// decimal number -> text in any base from 2 to 16 (repeated division)
function toBase(n, base) {
  if (n === 0) return '0';
  let out = '';
  while (n > 0) {
    out = DIGITS[n % base] + out;   // the remainder is the next digit, from the right
    n = Math.floor(n / base);
  }
  return out;
}

// text in any base -> decimal number (place values)
function fromBase(text, base) {
  let n = 0;
  for (const ch of text.toLowerCase()) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= base) throw new Error('"' + ch + '" is not a digit in base ' + base);
    n = n * base + d;               // shift everything one place left, add the new digit
  }
  return n;
}`;

  window.LESSONS.push({
    id: 'number-systems',
    title: 'Binary, Hexadecimal and Octal',
    summary: 'Place value in any base, converting between decimal and binary both ways, hexadecimal (and why programmers love it: colours, memory addresses, bytes), octal and Unix permissions, and how to write and convert these numbers in code.',
    sections: [
      {
        heading: 'Place value in any base',
        html: `
          <p>In decimal (base 10), the number <b>352</b> means 3 hundreds, 5 tens and 2 ones. Each place is worth 10 times the one on its right: 1, 10, 100, 1000.</p>
          <p>Nothing is special about 10, apart from our ten fingers. A number system can use any <b>base</b>:</p>
          <table class="tbl">
            <tr><th>Base</th><th>Name</th><th>Digits</th><th>Place values</th></tr>
            <tr><td>2</td><td>binary</td><td>0 1</td><td>1, 2, 4, 8, 16…</td></tr>
            <tr><td>8</td><td>octal</td><td>0 to 7</td><td>1, 8, 64, 512…</td></tr>
            <tr><td>10</td><td>decimal</td><td>0 to 9</td><td>1, 10, 100, 1000…</td></tr>
            <tr><td>16</td><td>hexadecimal</td><td>0 to 9, then A B C D E F</td><td>1, 16, 256, 4096…</td></tr>
          </table>
          <p>Because the same digits can mean different things, people mark the base: <code>0b101</code> or 101<sub>2</sub> for binary, <code>0x1F</code> or 1F<sub>16</sub> for hex, <code>0o17</code> for octal.</p>`
      },
      {
        heading: 'Decimal to binary and back',
        html: `
          <p><b>Binary to decimal:</b> add the place values that have a 1 (you did this in the last lesson). <code>1101</code> = 8 + 4 + 1 = <b>13</b>.</p>
          <p><b>Decimal to binary:</b> keep dividing by 2 and write down the remainders. They are the bits, from right to left:</p>
          <pre class="code-block">13 ÷ 2 = 6 remainder 1   ← rightmost bit
 6 ÷ 2 = 3 remainder 0
 3 ÷ 2 = 1 remainder 1
 1 ÷ 2 = 0 remainder 1   ← leftmost bit
13 = 1101</pre>
          <p>The same method works for any base: divide by 16 for hex, by 8 for octal. Try the converter below with your age, your house number or the year.</p>`,
        examples: [
          {
            code: conv + `

console.log(toBase(13, 2), toBase(255, 16), toBase(493, 8));
console.log(fromBase('1101', 2), fromBase('ff', 16), fromBase('755', 8));`
          }
        ]
      },
      {
        heading: 'Hexadecimal',
        html: `
          <p>Binary is long and hard to read: <code>1111000010101100</code>. Hexadecimal fixes that. Because 16 = 2<sup>4</sup>, <b>one hex digit is exactly four bits</b>, so a byte is always exactly two hex digits:</p>
          <pre class="code-block">binary:  1111 0000 1010 1100
hex:        F    0    A    C     →  0xF0AC</pre>
          <p>Converting is just looking up each group of four bits. That is why hex is everywhere in computing:</p>
          <ul>
            <li><b>Colours</b> on the web: <code>#C8611F</code> is red C8 (200), green 61 (97), blue 1F (31), one byte each.</li>
            <li><b>Memory addresses</b> in error messages and debuggers: <code>0x7ffd5a2c</code>.</li>
            <li><b>Bytes in files</b>: hex viewers show files two digits per byte. Every PNG file starts with <code>89 50 4E 47</code>.</li>
            <li>Network <b>MAC addresses</b> (<code>3c:22:fb:9a:10:6e</code>) and Unicode code points (<code>U+1F600</code>).</li>
          </ul>`
      },
      {
        heading: 'Octal and permissions',
        html: `
          <p><b>Octal</b> (base 8) groups bits in threes, since 8 = 2<sup>3</sup>. It was popular on old computers whose word sizes were multiples of 3, and survives today mainly in one place: <b>file permissions</b> on Linux and macOS.</p>
          <p>Each file has three yes/no permissions (read = 4, write = 2, execute = 1) for three groups of people (the owner, the file's group, everyone else). Each group is one octal digit:</p>
          <pre class="code-block">chmod 754 script.sh
  7 = 111 = rwx   owner: read, write, execute
  5 = 101 = r-x   group: read, execute
  4 = 100 = r--   others: read only</pre>
          <p>Nine bits, three octal digits. You will meet permissions again in Chapter 10.</p>`
      },
      {
        heading: 'Bases in code',
        html: `
          <p>Most programming languages can write and convert these numbers for you:</p>
          <table class="tbl">
            <tr><th>Task</th><th>JavaScript</th><th>Python</th></tr>
            <tr><td>Write a literal</td><td><code>0b1101</code>, <code>0xff</code>, <code>0o755</code></td><td>same</td></tr>
            <tr><td>Number → text</td><td><code>(255).toString(16)</code> → "ff"</td><td><code>hex(255)</code>, <code>bin(13)</code></td></tr>
            <tr><td>Text → number</td><td><code>parseInt('ff', 16)</code> → 255</td><td><code>int('ff', 16)</code></td></tr>
            <tr><td>Pad to 8 bits</td><td><code>(5).toString(2).padStart(8, '0')</code></td><td><code>format(5, '08b')</code></td></tr>
          </table>
          <p>The number itself is the same in every case: 0xff, 0b11111111 and 255 are one value written three ways. Bases are only about how we <b>write</b> numbers, not how the computer stores them (always binary).</p>`,
        examples: [
          {
            code: `console.log(0b1101, 0xff, 0o755);                 // 13 255 493
console.log((200).toString(16), (200).toString(2)); // c8 11001000
console.log(parseInt('c8', 16), parseInt('11001000', 2));
console.log((5).toString(2).padStart(8, '0'));`
          }
        ]
      }
    ],
    mistakes: [
      'Reading 10 as "ten" in every base: 10 in binary is two, in hex it is sixteen.',
      'Writing the remainders in the order you got them: they are the digits from right to left.',
      'Forgetting that hex letters are digits: A = 10 … F = 15.',
      'Thinking hex numbers are stored differently: the computer stores binary; hex is only a way of writing it.'
    ],
    recap: [
      'Each place is worth "base" times the place to its right.',
      'Binary → decimal: add the place values with a 1. Decimal → binary: divide by 2 and read the remainders bottom up.',
      'One hex digit = 4 bits, so one byte = two hex digits; used for colours, addresses and file bytes.',
      'One octal digit = 3 bits; used for Unix permissions like 755.',
      'toString(base) and parseInt(text, base) convert in JavaScript; the value is the same whatever base you write it in.'
    ],
    exercises: [
      {
        id: 'ns-match',
        kind: 'scenario',
        type: 'sort',
        title: 'Same number?',
        instructions: '<p>Sort each written number by the value it really has.</p>',
        buckets: ['Sixteen', 'Ten', 'Two hundred and fifty-five'],
        items: [
          { text: '0x10', bucket: 'Sixteen', why: '1 × 16 + 0.' },
          { text: '0b10000', bucket: 'Sixteen', why: 'The 16s place.' },
          { text: '0o20', bucket: 'Sixteen', why: '2 × 8 = 16.' },
          { text: '0xA', bucket: 'Ten', why: 'A = 10.' },
          { text: '0b1010', bucket: 'Ten', why: '8 + 2.' },
          { text: '0xFF', bucket: 'Two hundred and fifty-five', why: '15 × 16 + 15.' },
          { text: '0b11111111', bucket: 'Two hundred and fifty-five', why: 'All eight bits on.' },
          { text: '0o377', bucket: 'Two hundred and fifty-five', why: '3 × 64 + 7 × 8 + 7.' }
        ],
        hint: 'Work out the place values for each base.'
      },
      {
        id: 'ns-hex',
        kind: 'estimate',
        title: 'A colour in hex',
        instructions: '<p>The web colour <code>#2A9D8F</code> is a teal. How much <b>green</b> does it have, from 0 to 255? (Green is the middle pair of hex digits.)</p>',
        answer: 157,
        range: [157, 157],
        unit: 'out of 255',
        steps: 'The middle pair is <code>9D</code>: 9 × 16 + 13 = 144 + 13 = <b>157</b>.',
        hint: 'D is 13. The left digit is worth 16 times its value.'
      },
      {
        id: 'ns-code',
        title: 'Convert by hand',
        instructions: `<p>Write <code>toBinary(n)</code> that turns a whole number (0 or more) into a binary string, using repeated division by 2. Do <b>not</b> use <code>toString</code> for this: the point is to do it yourself.</p>`,
        starter: `function toBinary(n) {
  // divide by 2, collect the remainders
}

console.log(toBinary(13));`,
        solution: `function toBinary(n) {
  if (n === 0) return '0';
  let bits = '';
  while (n > 0) {
    bits = (n % 2) + bits;
    n = Math.floor(n / 2);
  }
  return bits;
}

console.log(toBinary(13));`,
        tests: `
          test('13', () => assertEqual(toBinary(13), '1101'));
          test('0', () => assertEqual(toBinary(0), '0'));
          test('1', () => assertEqual(toBinary(1), '1'));
          test('255', () => assertEqual(toBinary(255), '11111111'));
          test('256', () => assertEqual(toBinary(256), '100000000'));
          test('matches the built-in for 0..300', () => { for (let i = 0; i <= 300; i++) assertEqual(toBinary(i), i.toString(2)); });
          test('done by hand', () => assert(!/toString\\s*\\(/.test(source.replace(/console\\.log.*$/gm, '')), 'use division, not toString'));
        `,
        hint: 'n % 2 is the next bit (from the right); Math.floor(n / 2) is what is left. Stop at 0.'
      }
    ],
    quiz: [
      { q: 'What is 0x1F in decimal?', options: ['31', '115', '16', '25'], answer: 0, explain: '1 × 16 + 15 = 31.' },
      { q: 'Why is hex popular with programmers?', options: ['It uses fewer bits', 'One hex digit is exactly 4 bits, so bytes are two digits', 'Computers store hex internally', 'It is base 10'], answer: 1, explain: 'Easy to convert, short to read.' },
      { q: 'What is 13 in binary?', options: ['1011', '1101', '1110', '1001'], answer: 1, explain: '8 + 4 + 1.' },
      { q: 'chmod 640 gives the owner…', options: ['read only', 'read and write', 'read, write, execute', 'nothing'], answer: 1, explain: '6 = 4 + 2 = read + write.' },
      { q: 'In the colour #FF0000, which channel is at full brightness?', options: ['Red', 'Green', 'Blue', 'All three'], answer: 0, explain: 'FF is red; 00 green; 00 blue.' },
      { q: 'parseInt("101", 2) returns…', options: ['101', '5', '3', '"5"'], answer: 1, explain: '4 + 1 = 5.' }
    ],
    project: {
      id: 'ns-project',
      title: 'A converter for any base',
      instructions: `<p>Build a small converter that works for any base from 2 to 16, without <code>toString(base)</code> or <code>parseInt</code>:</p>
        <ul>
          <li><code>toBase(n, base)</code>: a whole number → its digits as lowercase text (for example <code>toBase(255, 16)</code> → <code>'ff'</code>).</li>
          <li><code>fromBase(text, base)</code>: text → number. Accept upper or lower case. If a character is not a valid digit in that base (like "2" in binary or "g" in hex), <b>throw an Error</b>.</li>
          <li><code>convert(text, from, to)</code>: use the two functions to convert text from one base to another (<code>convert('ff', 16, 2)</code> → <code>'11111111'</code>).</li>
        </ul>`,
      starter: `const DIGITS = '0123456789abcdef';

function toBase(n, base) {
}

function fromBase(text, base) {
}

function convert(text, from, to) {
}

console.log(convert('ff', 16, 2));`,
      solution: conv + `

function convert(text, from, to) {
  return toBase(fromBase(text, from), to);
}

console.log(convert('ff', 16, 2));`,
      tests: `
        test('toBase hex', () => assertEqual(toBase(255, 16), 'ff'));
        test('toBase octal', () => assertEqual(toBase(493, 8), '755'));
        test('toBase zero', () => assertEqual(toBase(0, 2), '0'));
        test('fromBase binary', () => assertEqual(fromBase('1101', 2), 13));
        test('fromBase upper-case hex', () => assertEqual(fromBase('C8', 16), 200));
        test('bad digit throws', () => assertThrows(() => fromBase('102', 2)));
        test('g is not hex', () => assertThrows(() => fromBase('fg', 16)));
        test('convert hex to binary', () => assertEqual(convert('ff', 16, 2), '11111111'));
        test('convert binary to octal', () => assertEqual(convert('111101101', 2, 8), '755'));
        test('round trip in base 3', () => { for (let i = 0; i < 200; i++) assertEqual(fromBase(toBase(i, 3), 3), i); });
        test('done by hand', () => assert(!/parseInt|toString\\s*\\(\\s*\\w/.test(source.replace(/console\\.log.*$/gm, '')), 'do the conversion yourself'));
      `,
      hint: 'toBase: DIGITS[n % base] is the next digit from the right. fromBase: n = n * base + DIGITS.indexOf(ch).'
    }
  });
})();
