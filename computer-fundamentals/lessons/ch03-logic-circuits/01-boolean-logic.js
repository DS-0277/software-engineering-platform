(function () {
  var tt = `// every combination of inputs, with the output of fn
function truthTable(fn, n) {
  const rows = [];
  for (let i = 0; i < 2 ** n; i++) {
    const inputs = [];
    for (let b = n - 1; b >= 0; b--) inputs.push((i >> b) & 1);   // the bits of i, left to right
    rows.push({ inputs, out: fn(...inputs) ? 1 : 0 });
  }
  return rows;
}`;

  window.LESSONS.push({
    id: 'boolean-logic',
    title: 'Boolean Logic',
    summary: 'The algebra of true and false that every computer is built on. AND, OR and NOT, truth tables, XOR, NAND and NOR, writing conditions as expressions, simplifying them with De Morgan\'s laws, and why the same logic appears in your code and in the chips.',
    sections: [
      {
        heading: 'True and false',
        html: `
          <p>In 1854 the English mathematician George Boole described an algebra with only two values, <b>true</b> and <b>false</b>. It seemed like a curiosity for 80 years, until Claude Shannon showed in 1937 that electrical switching circuits obey exactly the same rules. Since then, every digital computer has been built from Boolean logic.</p>
          <p>In circuits we write true as <b>1</b> (voltage on) and false as <b>0</b> (voltage off). A <b>Boolean expression</b> combines inputs with three basic operations:</p>
          <ul>
            <li><b>AND</b>: 1 only if <i>both</i> inputs are 1. "The door opens if you have a key AND the alarm is off."</li>
            <li><b>OR</b>: 1 if <i>at least one</i> input is 1. "The light comes on if the switch is on OR motion is detected."</li>
            <li><b>NOT</b>: flips its single input. "The heater runs if NOT warm enough."</li>
          </ul>`
      },
      {
        heading: 'Truth tables',
        html: `
          <p>A <b>truth table</b> lists every combination of inputs and the output for each. With <i>n</i> inputs there are 2<sup>n</sup> rows.</p>
          <table class="tbl">
            <tr><th>A</th><th>B</th><th>A AND B</th><th>A OR B</th><th>A XOR B</th><th>NOT A</th></tr>
            <tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>
            <tr><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td><td>1</td></tr>
            <tr><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td><td>0</td></tr>
            <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr>
          </table>
          <p>Truth tables are the "specification" of a circuit: if two circuits have the same truth table, they do the same job, however different they look inside.</p>`,
        examples: [
          {
            code: tt + `

console.log(truthTable((a, b) => a && b, 2));
console.log(truthTable((a, b, c) => (a || b) && !c, 3).map((r) => r.inputs.join('') + ' -> ' + r.out).join('\\n'));`
          }
        ]
      },
      {
        heading: 'More operations: XOR, NAND, NOR',
        html: `
          <ul>
            <li><b>XOR</b> (exclusive or): 1 if the inputs are <i>different</i>. It is "one or the other, but not both". XOR is the heart of binary addition (next-but-one lesson) and of simple encryption.</li>
            <li><b>NAND</b> (not and): the opposite of AND. 0 only when both inputs are 1.</li>
            <li><b>NOR</b> (not or): the opposite of OR. 1 only when both inputs are 0.</li>
          </ul>
          <p>NAND and NOR are special: each one alone is <b>universal</b>. You can build NOT, AND, OR and every other operation using only NAND gates. For example NOT A = A NAND A. Real chips use NAND heavily because it is the cheapest gate to make from transistors (next lesson).</p>`
      },
      {
        heading: 'Logic in your code',
        html: `
          <p>Programming languages have the same operations, with different symbols:</p>
          <table class="tbl">
            <tr><th>Logic</th><th>JavaScript, C, Java</th><th>Python</th><th>On whole numbers, bit by bit</th></tr>
            <tr><td>AND</td><td><code>a &amp;&amp; b</code></td><td><code>a and b</code></td><td><code>a &amp; b</code></td></tr>
            <tr><td>OR</td><td><code>a || b</code></td><td><code>a or b</code></td><td><code>a | b</code></td></tr>
            <tr><td>NOT</td><td><code>!a</code></td><td><code>not a</code></td><td><code>~a</code></td></tr>
            <tr><td>XOR</td><td><code>a !== b</code></td><td><code>a != b</code></td><td><code>a ^ b</code></td></tr>
          </table>
          <p>The single-character versions work on every bit of a number at once, which you already used for bit flags in Chapter 2. Under the hood, the CPU's ALU does them with rows of logic gates, one per bit.</p>`
      },
      {
        heading: "De Morgan's laws",
        html: `
          <p>Two rules, named after Augustus De Morgan, let you rewrite conditions:</p>
          <pre class="code-block">NOT (A AND B)  =  (NOT A) OR (NOT B)
NOT (A OR B)   =  (NOT A) AND (NOT B)</pre>
          <p>In words: to negate an AND, negate each part and switch to OR (and the other way round). This is useful in code reviews ("not (logged in and admin)" is the same as "not logged in, or not admin") and in chip design, where it lets engineers turn AND/OR circuits into cheaper NAND/NOR ones. Check it yourself in the gate playground: build both sides and compare their truth tables.</p>`,
        examples: [
          {
            code: `for (const a of [false, true]) for (const b of [false, true]) {
  console.log(a, b, !(a && b) === (!a || !b), !(a || b) === (!a && !b));
}`
          }
        ]
      }
    ],
    mistakes: [
      'Reading OR as "one or the other but not both": that is XOR. Ordinary OR is also true when both are true.',
      'Negating a condition by flipping only one part: NOT (A AND B) is NOT A OR NOT B.',
      'Mixing up && (logical) and & (bitwise) in code.',
      'Forgetting a row: n inputs always need 2ⁿ rows in the truth table.'
    ],
    recap: [
      'Boolean logic has two values, true (1) and false (0); Shannon showed circuits follow its rules.',
      'AND: both; OR: at least one; NOT: flip; XOR: different.',
      'A truth table lists all 2ⁿ input combinations and defines what a circuit does.',
      'NAND (or NOR) alone can build every other operation.',
      'De Morgan: NOT (A AND B) = NOT A OR NOT B, and NOT (A OR B) = NOT A AND NOT B.'
    ],
    exercises: [
      {
        id: 'bl-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which operation?',
        instructions: '<p>Which operation describes each rule?</p>',
        buckets: ['AND', 'OR', 'XOR', 'NOT'],
        items: [
          { text: 'A car starts only with the key in AND the brake pressed', bucket: 'AND', why: 'Both conditions needed.' },
          { text: 'A stair light with a switch at the top and the bottom: flipping either one changes it', bucket: 'XOR', why: 'The light is on when the two switches differ.' },
          { text: 'The alarm sounds if a door OR a window opens', bucket: 'OR', why: 'Either is enough, both too.' },
          { text: 'The "unsaved" dot shows when the file is not saved', bucket: 'NOT', why: 'A flip of one input.' },
          { text: 'You may enter with a ticket or a staff badge', bucket: 'OR', why: 'Either one, or both.' },
          { text: 'A two-person launch needs both officers\' keys turned', bucket: 'AND', why: 'Both inputs must be 1.' }
        ],
        hint: 'Both? At least one? Exactly one? Flip?'
      },
      {
        id: 'bl-demorgan',
        kind: 'scenario',
        type: 'choice',
        title: 'Rewrite the condition',
        instructions: '<p>Which condition means the same as <code>!(isMember &amp;&amp; hasPaid)</code>?</p>',
        options: [
          { text: '!isMember && !hasPaid', why: 'That is only true when both are false; the original is also true for a member who has not paid.' },
          { text: '!isMember || !hasPaid', why: 'Yes. De Morgan: negate each part and switch AND to OR.' },
          { text: 'isMember || hasPaid', why: 'That is not even a negation.' },
          { text: '!isMember && hasPaid', why: 'Only one of the cases.' }
        ],
        answer: 1,
        hint: 'Negate both parts and swap the operator.'
      },
      {
        id: 'bl-code',
        title: 'Build gates from NAND',
        instructions: `<p>You are given <code>nand(a, b)</code> (inputs and output are 0 or 1). Using <b>only</b> calls to <code>nand</code> (no <code>&amp;&amp;</code>, <code>||</code>, <code>!</code> or <code>?</code>), write <code>not(a)</code>, <code>and(a, b)</code> and <code>or(a, b)</code>.</p>`,
        starter: `const nand = (a, b) => (a & b) ? 0 : 1;

function not(a) {
}
function and(a, b) {
}
function or(a, b) {
}

console.log(not(0), and(1, 1), or(0, 1));`,
        solution: `const nand = (a, b) => (a & b) ? 0 : 1;

function not(a) { return nand(a, a); }
function and(a, b) { return not(nand(a, b)); }
function or(a, b) { return nand(not(a), not(b)); }

console.log(not(0), and(1, 1), or(0, 1));`,
        tests: `
          test('not', () => { assertEqual(not(0), 1); assertEqual(not(1), 0); });
          test('and', () => assertEqual([and(0,0), and(0,1), and(1,0), and(1,1)].join(''), '0001'));
          test('or', () => assertEqual([or(0,0), or(0,1), or(1,0), or(1,1)].join(''), '0111'));
          test('only nand', () => { const body = source.split('function not')[1] || ''; assert(!/&&|\\|\\||!(?!=)|\\?/.test(body), 'use only nand(...) in your three functions'); });
        `,
        hint: 'NOT a = a NAND a. AND = NOT of NAND. OR (by De Morgan) = (NOT a) NAND (NOT b).'
      }
    ],
    quiz: [
      { q: 'A AND B is 1 when…', options: ['Either is 1', 'Both are 1', 'They differ', 'Both are 0'], answer: 1, explain: 'Both inputs must be true.' },
      { q: 'How many rows does a truth table with 3 inputs have?', options: ['3', '6', '8', '9'], answer: 2, explain: '2³.' },
      { q: 'XOR of 1 and 1 is…', options: ['0', '1', '2', 'undefined'], answer: 0, explain: 'XOR is 1 only when the inputs differ.' },
      { q: 'Which gate alone can build every other?', options: ['AND', 'OR', 'NAND', 'XOR'], answer: 2, explain: 'NAND (and NOR) are universal.' },
      { q: 'NOT (A OR B) equals…', options: ['NOT A OR NOT B', 'NOT A AND NOT B', 'A AND B', 'A XOR B'], answer: 1, explain: 'De Morgan.' },
      { q: 'Who showed that switching circuits follow Boolean algebra?', options: ['Alan Turing', 'Claude Shannon', 'Ada Lovelace', 'Gordon Moore'], answer: 1, explain: 'In his 1937 master\'s thesis.' }
    ],
    project: {
      id: 'bl-project',
      title: 'A truth-table generator',
      instructions: `<p>Write <code>truthTable(fn, n)</code> that tries every combination of <code>n</code> inputs (each 0 or 1) on the function <code>fn</code> and returns an array of rows <code>{ inputs: [...], out }</code>, with <code>out</code> as 0 or 1. Rows go in counting order: 00, 01, 10, 11 for two inputs.</p>
        <p>Then write <code>sameTable(f, g, n)</code> that returns true if two functions give the same output for every row. Use it to check De Morgan's law.</p>`,
      starter: `function truthTable(fn, n) {
}

function sameTable(f, g, n) {
}

console.log(truthTable((a, b) => a ^ b, 2));
console.log(sameTable((a, b) => !(a && b), (a, b) => !a || !b, 2));`,
      solution: tt + `

function sameTable(f, g, n) {
  const a = truthTable(f, n), b = truthTable(g, n);
  return a.every((row, i) => row.out === b[i].out);
}

console.log(truthTable((a, b) => a ^ b, 2));
console.log(sameTable((a, b) => !(a && b), (a, b) => !a || !b, 2));`,
      tests: `
        test('XOR table', () => assertEqual(truthTable((a, b) => a ^ b, 2).map((r) => r.out).join(''), '0110'));
        test('row order and inputs', () => assertEqual(truthTable((a, b) => a, 2).map((r) => r.inputs.join('')).join(','), '00,01,10,11'));
        test('outputs are 0 or 1', () => assertEqual(truthTable((a, b) => a && b, 2)[3].out, 1));
        test('three inputs give 8 rows', () => assertEqual(truthTable((a, b, c) => a, 3).length, 8));
        test('majority of three', () => assertEqual(truthTable((a, b, c) => a + b + c >= 2, 3).map((r) => r.out).join(''), '00010111'));
        test('De Morgan holds', () => assertEqual(sameTable((a, b) => !(a || b), (a, b) => !a && !b, 2), true));
        test('a false "law" fails', () => assertEqual(sameTable((a, b) => !(a && b), (a, b) => !a && !b, 2), false));
      `,
      hint: 'Count i from 0 to 2ⁿ − 1; the bits of i are the inputs: (i >> b) & 1.'
    }
  });
})();
