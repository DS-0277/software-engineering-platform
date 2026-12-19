(function () {
  var twos = `// the bit pattern of n in a fixed number of bits (two's complement for negatives)
function toTwos(n, bits) {
  if (n < -(2 ** (bits - 1)) || n > 2 ** (bits - 1) - 1) throw new Error(n + ' does not fit in ' + bits + ' bits');
  const pattern = n < 0 ? 2 ** bits + n : n;     // a negative n is stored as 2^bits + n
  return pattern.toString(2).padStart(bits, '0');
}

function fromTwos(text) {
  const bits = text.length, u = parseInt(text, 2);
  return text[0] === '1' ? u - 2 ** bits : u;   // top bit set: it is negative
}`;

  var cents = `function toCents(price) {               // "12.5" or "12.50" -> 1250
  const [whole, frac = ''] = price.split('.');
  return Number(whole) * 100 + Number((frac + '00').slice(0, 2));
}

function formatCents(c) {                // 1250 -> "12.50"
  return Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0');
}

function total(prices) {
  return formatCents(prices.map(toCents).reduce((a, b) => a + b, 0));
}`;

  window.LESSONS.push({
    id: 'negative-and-decimal-numbers',
    title: 'Negative Numbers, Overflow and Decimals',
    summary: 'Numbers in a fixed number of bits: what happens when they overflow, how two\'s complement stores negative numbers so that ordinary addition still works, the integer sizes you meet in practice, how floating point stores decimals, and why 0.1 + 0.2 is not 0.3 (and how to handle money safely).',
    sections: [
      {
        heading: 'Fixed sizes and overflow',
        html: `
          <p>Hardware stores numbers in a <b>fixed</b> number of bits: 8, 16, 32 or 64. An 8-bit counter can hold 0 to 255. Add 1 to 255 and there is nowhere for the extra bit to go:</p>
          <pre class="code-block">  11111111   (255)
+ 00000001
= 00000000   (0, and the carry falls off the end)</pre>
          <p>The number <b>wraps around</b> to 0, like a car's odometer rolling over from 99999 to 00000. This is <b>overflow</b>, and it has caused famous bugs:</p>
          <ul>
            <li>In the arcade game Pac-Man, level 256 is a garbled screen, because the level counter is one byte.</li>
            <li>In 2014 YouTube had to upgrade its view counter when "Gangnam Style" was about to pass 2,147,483,647 views, the top of a 32-bit signed number.</li>
            <li>Many systems count time as seconds since 1 January 1970 in a 32-bit signed number. That runs out on <b>19 January 2038</b> (the "Year 2038 problem"); modern systems have moved to 64 bits.</li>
            <li>In 1996 the first Ariane 5 rocket destroyed itself 37 seconds after launch, after a 64-bit decimal value was converted into a 16-bit integer that could not hold it.</li>
          </ul>`
      },
      {
        heading: "Negative numbers: two's complement",
        html: `
          <p>How do you store −5 with only 0s and 1s? You could use the first bit as a sign, but then there would be two zeros (+0 and −0) and addition would need special rules. Nearly every computer uses <b>two's complement</b> instead:</p>
          <ul>
            <li>The leftmost bit is worth <b>minus</b> its usual value. In 8 bits it is worth −128 instead of +128.</li>
            <li>So <code>11111111</code> = −128 + 127 = <b>−1</b>, and <code>10000000</code> = <b>−128</b>.</li>
            <li>The 8-bit range is <b>−128 to +127</b> (still 256 patterns, half of them negative).</li>
          </ul>
          <p>To negate a number: <b>flip every bit, then add 1</b>.</p>
          <pre class="code-block"> 5 = 00000101
flip  11111010
+1    11111011 = −5</pre>
          <p>The magic: ordinary binary addition now just works. 5 + (−5) = <code>00000101 + 11111011</code> = <code>1 00000000</code>, and with the carry dropped, that is 0. The CPU needs no separate circuit for subtraction: it adds the negated number. Turn the number wheel below to see why: the negative numbers are simply the top half of the wheel.</p>`,
        examples: [
          {
            code: twos + `

console.log(toTwos(5, 8), toTwos(-5, 8), toTwos(-1, 8), toTwos(-128, 8));
console.log(fromTwos('11111011'), fromTwos('01111111'), fromTwos('10000000'));`
          }
        ]
      },
      {
        heading: 'Integer sizes in practice',
        html: `
          <table class="tbl">
            <tr><th>Size</th><th>Unsigned range</th><th>Signed range (two's complement)</th></tr>
            <tr><td>8 bits</td><td>0 to 255</td><td>−128 to 127</td></tr>
            <tr><td>16 bits</td><td>0 to 65,535</td><td>−32,768 to 32,767</td></tr>
            <tr><td>32 bits</td><td>0 to about 4.29 billion</td><td>about ±2.15 billion</td></tr>
            <tr><td>64 bits</td><td>0 to about 1.8 × 10<sup>19</sup></td><td>about ±9.2 × 10<sup>18</sup></td></tr>
          </table>
          <p>Languages like C, Rust, Java and Go make you choose a size (<code>int32</code>, <code>u8</code>, <code>long</code>). Python's whole numbers grow as big as needed. JavaScript's ordinary numbers are actually 64-bit floating point (next section), which hold whole numbers exactly only up to 2<sup>53</sup> (about 9 quadrillion), so it has a separate <code>BigInt</code> type for bigger ones.</p>`,
        examples: [
          {
            code: `console.log(Number.MAX_SAFE_INTEGER);                    // 2^53 - 1
console.log(2 ** 53 + 1 === 2 ** 53);                   // true! precision ran out
console.log(2n ** 64n);                                 // BigInt has no limit
// JavaScript's bit operators work in 32-bit two's complement:
console.log(2147483647 | 0, (2147483647 + 1) | 0);     // overflow wraps to negative`
          }
        ]
      },
      {
        heading: 'Floating point',
        html: `
          <p>For fractions and very large or very small numbers, computers use <b>floating point</b>, a binary version of scientific notation. In decimal you might write 6.02 × 10<sup>23</sup>; a float stores:</p>
          <ul>
            <li>a <b>sign</b> bit (+ or −),</li>
            <li>an <b>exponent</b> (the power of two, which makes the point "float"), and</li>
            <li>a <b>mantissa</b> (the significant digits, in binary).</li>
          </ul>
          <p>The standard (IEEE 754) has two common sizes: <b>32-bit "single"</b> (about 7 decimal digits of precision) and <b>64-bit "double"</b> (about 15 to 17 digits). JavaScript numbers, Python floats and Excel cells are all 64-bit doubles. GPUs and AI chips often use 16-bit or even 8-bit floats, trading precision for speed (Chapter 5).</p>
          <p>Floats can represent huge ranges (up to about 10<sup>308</sup>) but only a limited number of digits, so most values are stored as the <b>nearest</b> value that fits, not exactly.</p>`
      },
      {
        heading: 'Why 0.1 + 0.2 is not 0.3',
        html: `
          <p>In decimal, 1/3 = 0.3333… goes on forever. In binary, the same happens to numbers that look simple to us: <b>0.1</b> in binary is 0.000110011001100… repeating forever. A float must cut it off, so it stores a value extremely close to 0.1, but not exactly 0.1. Add two such values and the tiny errors show:</p>
          <pre class="code-block">0.1 + 0.2  →  0.30000000000000004</pre>
          <p>This is not a bug in JavaScript; every language using IEEE floats does the same. What to do about it:</p>
          <ul>
            <li><b>Never compare floats with ===.</b> Check that they are close: <code>Math.abs(a − b) &lt; 1e-9</code>.</li>
            <li><b>Money:</b> never store it in floats. Store whole <b>cents</b> (pennies) as integers, or use a decimal type (Python's <code>decimal</code>, Java's <code>BigDecimal</code>, a database <code>DECIMAL</code> column).</li>
            <li><b>Display:</b> round only when showing numbers to people (<code>toFixed(2)</code>), not while calculating.</li>
          </ul>`,
        examples: [
          {
            code: `console.log(0.1 + 0.2, 0.1 + 0.2 === 0.3);
console.log(Math.abs(0.1 + 0.2 - 0.3) < 1e-9);        // compare with a tolerance
console.log((0.1).toFixed(20));                         // what is really stored

let sum = 0;
for (let i = 0; i < 10; i++) sum += 0.1;
console.log(sum);                                       // not quite 1
console.log((10 + 20) / 100);                           // cents as integers: exact`
          }
        ]
      }
    ],
    mistakes: [
      'Assuming numbers can grow forever: fixed-size integers wrap around on overflow.',
      'Forgetting that a signed 8-bit number goes from −128 to 127, not −127 to 127 or −128 to 128.',
      'Comparing floating-point results with === .',
      'Storing money in floats: rounding errors creep into totals.',
      'Rounding in the middle of a calculation instead of only for display.'
    ],
    recap: [
      'Fixed-size numbers overflow and wrap around (255 + 1 = 0 in 8 bits).',
      'Two\'s complement: the top bit has a negative weight; negate by flipping the bits and adding 1; addition just works.',
      'Common sizes: 8, 16, 32, 64 bits; JavaScript numbers are exact for whole numbers only up to 2⁵³.',
      'Floating point stores sign, exponent and mantissa; 64-bit doubles give about 15 to 17 significant digits.',
      '0.1 has no exact binary form, so 0.1 + 0.2 ≠ 0.3; compare with a tolerance and keep money in integer cents.'
    ],
    exercises: [
      {
        id: 'nd-neg',
        kind: 'scenario',
        type: 'choice',
        title: 'Negate it',
        instructions: '<p>In 8-bit two\'s complement, 12 is <code>00001100</code>. Which pattern is −12?</p>',
        options: [
          { text: '10001100', why: 'That is sign-and-magnitude, not two\'s complement (it would be −116).' },
          { text: '11110011', why: 'That is just flipped; you still need to add 1 (this is −13).' },
          { text: '11110100', why: 'Yes. Flip to 11110011, add 1 to get 11110100. Check: −128 + 64 + 32 + 16 + 4 = −12.' },
          { text: '00001100', why: 'That is +12.' }
        ],
        answer: 2,
        hint: 'Flip every bit, then add 1.'
      },
      {
        id: 'nd-overflow',
        kind: 'estimate',
        title: 'The 2038 problem',
        instructions: '<p>A signed 32-bit number can count up to 2,147,483,647 seconds. About how many <b>years</b> is that? (Use 365.25 days per year.)</p>',
        answer: 68.05,
        range: [67.5, 68.5],
        unit: 'years',
        steps: '2,147,483,647 ÷ (60 × 60 × 24 × 365.25) = 2,147,483,647 ÷ 31,557,600 ≈ <b>68 years</b>. 1970 + 68 = 2038.',
        hint: 'Seconds in a year: 60 × 60 × 24 × 365.25.'
      },
      {
        id: 'nd-code',
        title: 'Two\'s complement by hand',
        instructions: `<p>Write <code>toTwos(n, bits)</code> that returns the bit pattern (as text) of the whole number <code>n</code> in <code>bits</code> bits, using two's complement for negatives. If <code>n</code> does not fit in the signed range, <b>throw an Error</b>.</p>
          <p>Shortcut: a negative <code>n</code> is stored as the unsigned number <code>2 ** bits + n</code>. So −1 in 8 bits is 256 − 1 = 255 = <code>11111111</code>.</p>`,
        starter: `function toTwos(n, bits) {
}

console.log(toTwos(-5, 8));`,
        solution: twos + `

console.log(toTwos(-5, 8));`,
        tests: `
          test('5 in 8 bits', () => assertEqual(toTwos(5, 8), '00000101'));
          test('-5 in 8 bits', () => assertEqual(toTwos(-5, 8), '11111011'));
          test('-1 in 8 bits', () => assertEqual(toTwos(-1, 8), '11111111'));
          test('-128 in 8 bits', () => assertEqual(toTwos(-128, 8), '10000000'));
          test('127 in 8 bits', () => assertEqual(toTwos(127, 8), '01111111'));
          test('-1 in 4 bits', () => assertEqual(toTwos(-1, 4), '1111'));
          test('128 does not fit in 8 bits', () => assertThrows(() => toTwos(128, 8)));
          test('-129 does not fit in 8 bits', () => assertThrows(() => toTwos(-129, 8)));
        `,
        hint: 'Check the range −2^(bits−1) to 2^(bits−1) − 1, then pad (2 ** bits + n).toString(2) for negatives.'
      }
    ],
    quiz: [
      { q: 'What does 255 + 1 give in an 8-bit unsigned counter?', options: ['256', '0', '-1', 'An error, always'], answer: 1, explain: 'It wraps around.' },
      { q: 'The range of a signed 8-bit number is…', options: ['0 to 255', '−127 to 127', '−128 to 127', '−256 to 255'], answer: 2, explain: 'Still 256 patterns.' },
      { q: 'In two\'s complement, how do you negate a number?', options: ['Flip the first bit', 'Flip all bits and add 1', 'Reverse the bits', 'Subtract from 100'], answer: 1, explain: 'Then addition just works.' },
      { q: 'Why does 0.1 + 0.2 give 0.30000000000000004?', options: ['A JavaScript bug', '0.1 and 0.2 cannot be stored exactly in binary', 'The CPU is overheating', 'Too few registers'], answer: 1, explain: 'Like 1/3 in decimal.' },
      { q: 'How should a shop store prices?', options: ['As 32-bit floats', 'As whole cents (integers) or a decimal type', 'As text only', 'As doubles, rounded each step'], answer: 1, explain: 'Exact arithmetic for money.' },
      { q: 'What is 11111111 as a signed 8-bit number?', options: ['255', '−1', '−127', '−128'], answer: 1, explain: '−128 + 127.' }
    ],
    project: {
      id: 'nd-project',
      title: 'A checkout that adds up exactly',
      instructions: `<p>A shop's checkout adds prices sent as text, like <code>"19.99"</code>. Adding them as floats sometimes gives totals like 0.30000000000000004. Fix it by working in whole cents:</p>
        <ul>
          <li><code>toCents(price)</code>: <code>"19.99"</code> → 1999, <code>"3.5"</code> → 350, <code>"7"</code> → 700. (Prices are never negative and have at most 2 decimal places.)</li>
          <li><code>formatCents(c)</code>: 1999 → <code>"19.99"</code>, 5 → <code>"0.05"</code>, 700 → <code>"7.00"</code>.</li>
          <li><code>total(prices)</code>: adds an array of price strings and returns the total as text. <code>total(["0.10", "0.20"])</code> must be exactly <code>"0.30"</code>.</li>
        </ul>
        <p>Do not use <code>parseFloat</code> on the prices: split on the dot instead.</p>`,
      starter: `function toCents(price) {
}

function formatCents(c) {
}

function total(prices) {
}

console.log(total(['0.10', '0.20']), total(['19.99', '3.5', '7']));`,
      solution: cents + `

console.log(total(['0.10', '0.20']), total(['19.99', '3.5', '7']));`,
      tests: `
        test('toCents with two decimals', () => assertEqual(toCents('19.99'), 1999));
        test('toCents with one decimal', () => assertEqual(toCents('3.5'), 350));
        test('toCents with no decimals', () => assertEqual(toCents('7'), 700));
        test('formatCents pads', () => assertEqual(formatCents(5), '0.05'));
        test('formatCents whole', () => assertEqual(formatCents(700), '7.00'));
        test('0.10 + 0.20 is exactly 0.30', () => assertEqual(total(['0.10', '0.20']), '0.30'));
        test('a mixed basket', () => assertEqual(total(['19.99', '3.5', '7']), '30.49'));
        test('many small items', () => assertEqual(total(Array(10).fill('0.1')), '1.00'));
        test('no parseFloat', () => assert(!/parseFloat/.test(source), 'split on the dot instead'));
      `,
      hint: 'price.split(".") gives the whole part and the fraction. Pad the fraction to two digits with (frac + "00").slice(0, 2).'
    }
  });
})();
