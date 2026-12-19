(function () {
  var adder = `const xor = (a, b) => a ^ b, and = (a, b) => a & b, or = (a, b) => a | b;

function halfAdder(a, b) {
  return { sum: xor(a, b), carry: and(a, b) };
}

function fullAdder(a, b, cin) {
  const h1 = halfAdder(a, b);
  const h2 = halfAdder(h1.sum, cin);
  return { sum: h2.sum, carry: or(h1.carry, h2.carry) };
}

// add two numbers given as arrays of bits, rightmost bit last: [0,1,0,1] = 5
function rippleAdd(A, B) {
  const out = new Array(A.length);
  let carry = 0;
  for (let i = A.length - 1; i >= 0; i--) {      // from the rightmost bit
    const r = fullAdder(A[i], B[i], carry);
    out[i] = r.sum;
    carry = r.carry;                             // the carry "ripples" left
  }
  return { bits: out, carry };
}`;

  window.LESSONS.push({
    id: 'adders',
    title: 'Adding with Gates',
    summary: 'How a handful of logic gates adds numbers. Binary addition by hand, the half adder (XOR and AND), the full adder, chaining full adders into a ripple-carry adder, how the same circuit subtracts with two\'s complement, and how an ALU picks between operations.',
    sections: [
      {
        heading: 'Binary addition by hand',
        html: `
          <p>Adding in binary works just like adding in decimal at school: column by column from the right, carrying when a column overflows. There are only four cases for one column:</p>
          <pre class="code-block">0 + 0 = 0
0 + 1 = 1
1 + 0 = 1
1 + 1 = 10   (write 0, carry 1)</pre>
          <p>And with a carry coming in, 1 + 1 + 1 = 11 (write 1, carry 1). For example:</p>
          <pre class="code-block">  carries:  1 1 1
            0 1 1 0   (6)
          + 0 1 1 1   (7)
          = 1 1 0 1   (13)</pre>`
      },
      {
        heading: 'The half adder',
        html: `
          <p>Look at one column of two bits A and B, and compare it with the truth tables from the Boolean logic lesson:</p>
          <table class="tbl">
            <tr><th>A</th><th>B</th><th>sum</th><th>carry</th></tr>
            <tr><td>0</td><td>0</td><td>0</td><td>0</td></tr>
            <tr><td>0</td><td>1</td><td>1</td><td>0</td></tr>
            <tr><td>1</td><td>0</td><td>1</td><td>0</td></tr>
            <tr><td>1</td><td>1</td><td>0</td><td>1</td></tr>
          </table>
          <p>The sum column is exactly <b>XOR</b>, and the carry column is exactly <b>AND</b>. So one XOR gate and one AND gate add two bits. This circuit is called a <b>half adder</b> ("half" because it cannot accept a carry from the column to its right).</p>`
      },
      {
        heading: 'The full adder',
        html: `
          <p>Every column except the rightmost also has a <b>carry in</b>. A <b>full adder</b> adds three bits (A, B and carry-in) and outputs a sum and a carry-out. It is two half adders and an OR gate:</p>
          <ol>
            <li>The first half adder adds A and B.</li>
            <li>The second adds that sum to the carry-in, giving the final sum.</li>
            <li>If either half adder produced a carry, an OR gate passes it on as the carry-out.</li>
          </ol>
          <p>Flip the inputs in the circuit widget and watch the signals light up through each gate. A full adder is about 28 transistors in CMOS.</p>`,
        examples: [
          {
            code: adder + `

for (const [a, b, c] of [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]]) {
  console.log(a, '+', b, '+', c, '=', fullAdder(a, b, c));
}`
          }
        ]
      },
      {
        heading: 'Ripple-carry adders',
        html: `
          <p>To add two 8-bit numbers, put 8 full adders side by side. Each column's carry-out wires into the carry-in of the column on its left. The carry "ripples" from right to left, like dominoes, which is why this is called a <b>ripple-carry adder</b>.</p>
          <p>The weakness is speed: the leftmost column cannot finish until every carry to its right has settled. For 64-bit numbers that is 64 full-adder delays. Real CPUs use cleverer <b>carry-lookahead</b> adders that work out all the carries at once with extra gates, trading transistors for speed.</p>
          <p>The final carry-out that falls off the left end is the <b>overflow</b> you met in Chapter 2. CPUs keep it in a special flag, so programs can check whether a result fitted.</p>`,
        examples: [
          {
            code: adder + `

const r = rippleAdd([0, 1, 1, 0], [0, 1, 1, 1]);   // 6 + 7
console.log(r.bits.join(''), 'carry', r.carry);     // 1101 = 13
console.log(rippleAdd([1, 1, 1, 1], [0, 0, 0, 1])); // 15 + 1 overflows in 4 bits`
          }
        ]
      },
      {
        heading: 'Subtraction and the ALU',
        html: `
          <p>Subtraction needs no new circuit. Thanks to two's complement, <code>A − B = A + (NOT B) + 1</code>. So the CPU flips every bit of B with XOR gates and sets the first carry-in to 1. The same adder now subtracts.</p>
          <p>The <b>ALU</b> (arithmetic logic unit) bundles several such circuits: an adder/subtractor, rows of AND, OR, XOR and NOT gates (one per bit), shifters and comparators. A few control bits from the instruction choose which result comes out, using a circuit called a <b>multiplexer</b> (a "selector": several inputs, one output, chosen by control bits). This is the ALU you met inside the CPU in Chapter 1, and it is what runs <code>ADD</code> and <code>SUB</code> on the toy computer.</p>
          <p>The ALU also sets <b>flags</b>: zero (the result was 0), negative, carry and overflow. Conditional jumps like the toy computer's <code>JZ</code> and <code>JNEG</code> just read these flags.</p>`
      }
    ],
    mistakes: [
      'Writing 1 + 1 = 2 in binary: it is 10 (sum 0, carry 1).',
      'Forgetting the carry-in in every column except the rightmost.',
      'Thinking CPUs need a separate subtraction circuit: they add the two\'s complement.',
      'Ignoring the final carry: in fixed-size arithmetic it means overflow.'
    ],
    recap: [
      'Binary addition goes column by column with carries, like decimal.',
      'Half adder: sum = A XOR B, carry = A AND B.',
      'Full adder: two half adders plus an OR, adding A, B and a carry-in.',
      'Chained full adders make a ripple-carry adder; carry-lookahead makes it faster.',
      'A − B = A + NOT B + 1; the ALU uses a multiplexer to choose between operations and sets flags.'
    ],
    exercises: [
      {
        id: 'ad-hand',
        kind: 'estimate',
        title: 'Add by hand',
        instructions: '<p>Add <code>1011</code> and <code>0110</code> in binary. What is the result in <b>decimal</b>?</p>',
        answer: 17,
        range: [17, 17],
        unit: '',
        steps: '1011 = 11, 0110 = 6. 1011 + 0110 = <code>10001</code> = <b>17</b>. Note the result needs 5 bits: in a 4-bit adder it would overflow to 0001.',
        hint: 'Either add column by column with carries, or convert first and check.'
      },
      {
        id: 'ad-order',
        kind: 'scenario',
        type: 'order',
        title: 'Inside a full adder',
        instructions: '<p>Order what happens inside one full adder.</p>',
        items: ['XOR A and B (first half adder)', 'XOR that result with the carry-in to get the sum', 'Collect the carries of both half adders', 'OR them to get the carry-out for the next column'],
        hint: 'Two half adders, then the OR.'
      },
      {
        id: 'ad-code',
        title: 'A half adder and a full adder',
        instructions: `<p>Write <code>halfAdder(a, b)</code> and <code>fullAdder(a, b, cin)</code>. Each returns <code>{ sum, carry }</code> with bits 0 or 1. Use the bitwise operators <code>^</code> (XOR), <code>&amp;</code> (AND) and <code>|</code> (OR), not <code>+</code>.</p>`,
        starter: `function halfAdder(a, b) {
}

function fullAdder(a, b, cin) {
}

console.log(halfAdder(1, 1), fullAdder(1, 1, 1));`,
        solution: `function halfAdder(a, b) {
  return { sum: a ^ b, carry: a & b };
}

function fullAdder(a, b, cin) {
  const h1 = halfAdder(a, b), h2 = halfAdder(h1.sum, cin);
  return { sum: h2.sum, carry: h1.carry | h2.carry };
}

console.log(halfAdder(1, 1), fullAdder(1, 1, 1));`,
        tests: `
          test('half adder table', () => assertEqual([[0,0],[0,1],[1,0],[1,1]].map(([a,b]) => { const r = halfAdder(a,b); return '' + r.sum + r.carry; }).join(' '), '00 10 10 01'));
          test('full adder: every case adds up', () => { for (let i = 0; i < 8; i++) { const a = i >> 2 & 1, b = i >> 1 & 1, c = i & 1, r = fullAdder(a, b, c); assertEqual(r.sum + 2 * r.carry, a + b + c); } });
          test('1 + 1 + 1', () => { const r = fullAdder(1, 1, 1); assertEqual(r.sum, 1); assertEqual(r.carry, 1); });
          test('gates, not +', () => assert(!/[^+]\\+[^+=]/.test(source.split('console.log')[0]), 'use ^, & and | instead of +'));
        `,
        hint: 'sum = a ^ b, carry = a & b. A full adder is two half adders and an OR.'
      }
    ],
    quiz: [
      { q: 'In a half adder, the sum bit is…', options: ['A AND B', 'A OR B', 'A XOR B', 'NOT A'], answer: 2, explain: '1 when exactly one input is 1.' },
      { q: 'And the carry bit is…', options: ['A AND B', 'A OR B', 'A XOR B', 'NOT B'], answer: 0, explain: 'Only 1 + 1 carries.' },
      { q: 'What does a full adder add?', options: ['Two bits', 'Three bits: A, B and a carry-in', 'Two bytes', 'Any number of bits'], answer: 1, explain: 'It chains with its neighbours.' },
      { q: 'Why is a ripple-carry adder slow for 64 bits?', options: ['Each carry must wait for the one to its right', 'It uses too many wires', 'It needs a clock per bit', 'It only adds odd numbers'], answer: 0, explain: 'Carry-lookahead fixes this.' },
      { q: 'How does a CPU subtract B from A?', options: ['With a separate subtractor', 'A + (NOT B) + 1, using the adder', 'By counting down', 'It cannot'], answer: 1, explain: 'Two\'s complement.' },
      { q: 'A multiplexer…', options: ['Multiplies numbers', 'Chooses one of several inputs, based on control bits', 'Adds carries', 'Stores a bit'], answer: 1, explain: 'The ALU uses one to pick its result.' }
    ],
    project: {
      id: 'ad-project',
      title: 'An 8-bit adder and subtractor',
      instructions: `<p>Numbers are arrays of bits, leftmost first: <code>[0,0,0,0,0,1,0,1]</code> is 5.</p>
        <ul>
          <li><code>fullAdder(a, b, cin)</code> → <code>{ sum, carry }</code>, built from <code>^</code>, <code>&amp;</code> and <code>|</code>.</li>
          <li><code>rippleAdd(A, B, cin)</code>: add two equal-length bit arrays from right to left, starting with carry-in <code>cin</code> (default 0). Return <code>{ bits, carry }</code>.</li>
          <li><code>subtract(A, B)</code>: return the bits of A − B using the trick <code>A + (NOT B) + 1</code> (flip each bit of B, and start with a carry-in of 1). Return just the bits.</li>
        </ul>
        <p>The helpers <code>toBits(n, w)</code> and <code>toNum(bits)</code> are given, for checking.</p>`,
      starter: `const toBits = (n, w) => Array.from({ length: w }, (_, i) => (n >> (w - 1 - i)) & 1);
const toNum = (bits) => bits.reduce((n, b) => n * 2 + b, 0);

function fullAdder(a, b, cin) {
}

function rippleAdd(A, B, cin = 0) {
}

function subtract(A, B) {
}

console.log(toNum(rippleAdd(toBits(100, 8), toBits(55, 8)).bits), toNum(subtract(toBits(100, 8), toBits(55, 8))));`,
      solution: `const toBits = (n, w) => Array.from({ length: w }, (_, i) => (n >> (w - 1 - i)) & 1);
const toNum = (bits) => bits.reduce((n, b) => n * 2 + b, 0);

function fullAdder(a, b, cin) {
  const s1 = a ^ b;
  return { sum: s1 ^ cin, carry: (a & b) | (s1 & cin) };
}

function rippleAdd(A, B, cin = 0) {
  const bits = new Array(A.length);
  let carry = cin;
  for (let i = A.length - 1; i >= 0; i--) {
    const r = fullAdder(A[i], B[i], carry);
    bits[i] = r.sum;
    carry = r.carry;
  }
  return { bits, carry };
}

function subtract(A, B) {
  return rippleAdd(A, B.map((b) => b ^ 1), 1).bits;
}

console.log(toNum(rippleAdd(toBits(100, 8), toBits(55, 8)).bits), toNum(subtract(toBits(100, 8), toBits(55, 8))));`,
      tests: `
        test('100 + 55', () => assertEqual(toNum(rippleAdd(toBits(100, 8), toBits(55, 8)).bits), 155));
        test('no carry out', () => assertEqual(rippleAdd(toBits(100, 8), toBits(55, 8)).carry, 0));
        test('overflow: 200 + 100 in 8 bits', () => { const r = rippleAdd(toBits(200, 8), toBits(100, 8)); assertEqual(toNum(r.bits), 44); assertEqual(r.carry, 1); });
        test('every 4-bit sum', () => { for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) assertEqual(toNum(rippleAdd(toBits(a, 4), toBits(b, 4)).bits), (a + b) % 16); });
        test('100 − 55', () => assertEqual(toNum(subtract(toBits(100, 8), toBits(55, 8))), 45));
        test('5 − 7 wraps to the two\\'s complement of −2', () => assertEqual(subtract(toBits(5, 8), toBits(7, 8)).join(''), '11111110'));
      `,
      hint: 'Loop i from the last index down to 0, carrying r.carry into the next step. For subtract, flip B with b ^ 1 and pass cin = 1.'
    }
  });
})();
