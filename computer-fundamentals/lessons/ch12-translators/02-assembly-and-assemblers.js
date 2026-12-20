(function () {
  window.LESSONS.push({
    id: 'assembly-and-assemblers',
    title: 'Assembly and Assemblers',
    summary: 'Assembly language as human-readable machine code: mnemonics, registers, addresses and labels; how a two-pass assembler builds a symbol table and then emits machine code; real x86 and ARM assembly; and when people still write assembly today.',
    sections: [
      {
        heading: 'Machine code with names',
        html: `
          <p><b>Assembly language</b> gives every machine instruction a short name, a <b>mnemonic</b>, and lets you name memory locations instead of counting addresses. On the toy computer:</p>
          <pre><code>        LOAD a      ; ACC = a
        ADD b       ; ACC = ACC + b
        OUT         ; print ACC
        HALT
a       DAT 20      ; a memory cell holding 20
b       DAT 22</code></pre>
          <p>Each line is one instruction (or one piece of data, <code>DAT</code>). The words <code>a</code> and <code>b</code> are <b>labels</b>: names for addresses. The text after <code>;</code> is a comment. An <b>assembler</b> turns this into the numbers <code>104 305 900 000 020 022</code>.</p>`
      },
      {
        heading: 'How an assembler works',
        html: `
          <p>An assembler usually makes <b>two passes</b> over the program:</p>
          <ol>
            <li><b>Pass 1</b>: go through the lines counting addresses, and record each label\'s address in a <b>symbol table</b>: <code>{ a: 4, b: 5 }</code>. This is needed because a jump can mention a label that is defined further down.</li>
            <li><b>Pass 2</b>: go through again and turn each line into a number: look up the mnemonic\'s operation code (<code>ADD</code> → 3) and the address (<code>b</code> → 5), then combine them (<code>3 × 100 + 5 = 305</code>).</li>
          </ol>
          <p>Along the way it reports errors such as unknown instructions, labels used twice or never defined, and addresses out of range. Unlike a compiler, an assembler does not decide <i>how</i> to do anything: every line already names one instruction.</p>`
      },
      {
        heading: 'Loops and decisions',
        html: `
          <p>High-level <code>if</code> and <code>while</code> do not exist in machine code. They become <b>jumps</b>. A countdown from 3:</p>
          <pre><code>        LOAD n
loop    OUT         ; print n
        SUB one
        STORE n
        JZ done     ; if n is 0, leave the loop
        JUMP loop
done    HALT
n       DAT 3
one     DAT 1</code></pre>
          <p>The program prints 3, 2, 1. Every loop in every language ends up as a test and a jump back like this, and every <code>if</code> as a test and a jump over the code to skip.</p>`
      },
      {
        heading: 'Real assembly',
        html: `
          <p>Real CPUs have more registers and many more instructions, and each instruction set has its own assembly. Adding two numbers and returning the result:</p>
          <table class="tbl">
            <tr><th>x86-64 (Intel and AMD)</th><th>ARM64 (Apple silicon, phones)</th></tr>
            <tr><td><pre><code>add_two:
    mov  eax, edi
    add  eax, esi
    ret</code></pre></td><td><pre><code>add_two:
    add  w0, w0, w1
    ret</code></pre></td></tr>
          </table>
          <p>The ideas are identical to the toy machine: load values into registers, operate on them, store or return the result, jump. Websites such as Compiler Explorer (godbolt.org) show the assembly a compiler makes for any C, Rust or Go code.</p>`
      },
      {
        heading: 'Who writes assembly today',
        html: `
          <ul>
            <li><b>Boot code and kernels</b>: the first instructions after power-on and small parts of operating systems that switch modes or handle interrupts (Chapters 8 and 10).</li>
            <li><b>Speed-critical inner loops</b>: video codecs and encryption libraries use hand-written vector (SIMD) instructions.</li>
            <li><b>Tiny microcontrollers</b> with a few kilobytes of memory.</li>
            <li><b>Security research and debugging</b>: reading the assembly of a program when there is no source code, or to find out exactly why a crash happened.</li>
          </ul>
          <p>Most people never write it, but being able to <i>read</i> a little assembly makes compilers, debuggers and performance much less mysterious.</p>`
      }
    ],
    mistakes: [
      'Thinking assembly is portable: x86 assembly does not run on ARM.',
      'Forgetting that a label is just a name for an address.',
      'Forgetting HALT, so the CPU runs straight into your data as if it were instructions.',
      'Using a label before checking it is defined exactly once.'
    ],
    recap: [
      'Assembly is machine code with mnemonics, labels and comments.',
      'A two-pass assembler builds a symbol table, then emits one number per line.',
      'Loops and ifs become tests and jumps.',
      'x86-64 and ARM64 assembly differ, but the ideas are the same.',
      'Assembly is still used for boot code, kernels, fast inner loops, tiny chips and security work.'
    ],
    exercises: [
      {
        id: 'asm-est',
        kind: 'estimate',
        title: 'Assemble by hand',
        instructions: '<p>On the toy computer, ADD has operation code 3. A program\'s symbol table says <code>total</code> is at address 17. What number does the assembler produce for <code>ADD total</code>?</p>',
        answer: 317,
        range: [317, 317],
        unit: '',
        steps: 'Operation code × 100 + address = 3 × 100 + 17 = <b>317</b>.',
        hint: 'The first digit is the operation, the last two the address.'
      },
      {
        id: 'asm-order',
        kind: 'scenario',
        type: 'order',
        title: 'What does the assembler do?',
        instructions: '<p>Put the assembler\'s work in order.</p>',
        items: [
          'Read the source file and strip comments and blank lines',
          'Pass 1: count addresses and record each label in the symbol table',
          'Check for labels defined twice',
          'Pass 2: look up each mnemonic and address and combine them into a number',
          'Write the numbers out as machine code'
        ],
        hint: 'You cannot look up a label before pass 1 has found it.'
      },
      {
        id: 'asm-code',
        title: 'Pass 1: the symbol table',
        instructions: `<p>Write <code>symbols(source)</code>, the first pass of an assembler for the toy computer. Ignore blank lines and comments (from <code>;</code> to the end of the line). Every other line takes one address, starting at 0. A line whose first word is not an instruction or <code>DAT</code> starts with a label. Return an object mapping labels to addresses. Throw an error if a label is defined twice.</p>`,
        starter: `const OPS = ['HALT', 'LOAD', 'STORE', 'ADD', 'SUB', 'JUMP', 'JZ', 'JNEG', 'IN', 'OUT', 'DAT'];

function symbols(source) {
}

console.log(symbols('        LOAD n\\nloop    OUT\\n        SUB one\\n        JZ done ; finished?\\n        JUMP loop\\ndone    HALT\\nn       DAT 3\\none     DAT 1'));`,
        solution: `const OPS = ['HALT', 'LOAD', 'STORE', 'ADD', 'SUB', 'JUMP', 'JZ', 'JNEG', 'IN', 'OUT', 'DAT'];

function symbols(source) {
  const table = {};
  let addr = 0;
  for (const raw of source.split('\\n')) {
    const line = raw.replace(/;.*$/, '').trim();
    if (!line) continue;
    const first = line.split(/\\s+/)[0];
    if (!OPS.includes(first.toUpperCase())) {
      if (first in table) throw new Error('label used twice: ' + first);
      table[first] = addr;
    }
    addr++;
  }
  return table;
}

console.log(symbols('        LOAD n\\nloop    OUT\\n        SUB one\\n        JZ done ; finished?\\n        JUMP loop\\ndone    HALT\\nn       DAT 3\\none     DAT 1'));`,
        tests: `
          const src = '        LOAD n\\nloop    OUT\\n        SUB one\\n        JZ done ; finished?\\n        JUMP loop\\ndone    HALT\\nn       DAT 3\\none     DAT 1';
          test('loop', () => assertEqual(symbols(src).loop, 1));
          test('done', () => assertEqual(symbols(src).done, 5));
          test('data', () => assertEqual(symbols(src).one, 7));
          test('same as CF', () => assertEqual(JSON.stringify(symbols(src)), JSON.stringify(CF.assemble(src).labels)));
          test('comments and blanks skipped', () => assertEqual(symbols('; hi\\n\\nx DAT 1').x, 0));
          test('duplicate', () => assertThrows(() => symbols('a DAT 1\\na DAT 2')));
        `,
        hint: 'Strip the comment, skip empty lines, and look at the first word. Count an address for every remaining line.'
      }
    ],
    quiz: [
      { q: 'What is a mnemonic in assembly?', options: ['A memory chip', 'A short name for an instruction, like ADD', 'A comment', 'A type of loop'], answer: 1, explain: 'It stands for one machine operation.' },
      { q: 'Why do assemblers usually make two passes?', options: ['To check spelling twice', 'Jumps can mention labels defined later, so addresses must be collected first', 'To make the program faster', 'One pass per CPU core'], answer: 1, explain: 'Pass 1 builds the symbol table.' },
      { q: 'A while loop in machine code becomes…', options: ['A special loop instruction only', 'A test and a jump back', 'A comment', 'A label only'], answer: 1, explain: 'Plus a jump out when the test fails.' },
      { q: 'Can x86-64 assembly run on an ARM64 CPU?', options: ['Yes, always', 'No, each instruction set has its own assembly and machine code', 'Only on weekends', 'Only if it has comments'], answer: 1, explain: 'It needs translating (like Rosetta 2) or rewriting.' },
      { q: 'What happens if a toy program forgets HALT?', options: ['Nothing', 'The CPU keeps going and runs the data cells as if they were instructions', 'It halts anyway', 'The assembler adds it'], answer: 1, explain: 'The CPU cannot tell code from data.' },
      { q: 'Where is assembly still commonly written?', options: ['Web page layouts', 'Boot code, kernel parts and speed-critical loops', 'Spreadsheets', 'Emails'], answer: 1, explain: 'And tiny microcontrollers.' }
    ],
    project: {
      id: 'asm-project',
      title: 'A complete assembler',
      instructions: `<p>Write <code>assemble(source)</code> for the toy computer and return an array of numbers, one per non-blank line. Operation codes: HALT 0, LOAD 1, STORE 2, ADD 3, SUB 4, JUMP 5, JZ 6, JNEG 7, IN 8, OUT 9. HALT, IN and OUT take no address (OUT is 900); the others are <code>code × 100 + address</code>, where the address is a number or a label. <code>DAT n</code> stores the number n (default 0). Comments start with <code>;</code>. Throw an error for an unknown instruction or an unknown label. Check your result against <code>CF.assemble(source).memory</code>.</p>`,
      starter: `const CODES = { HALT: 0, LOAD: 1, STORE: 2, ADD: 3, SUB: 4, JUMP: 5, JZ: 6, JNEG: 7, IN: 8, OUT: 9 };

function assemble(source) {
}

const prog = 'LOAD a\\nADD b\\nOUT\\nHALT\\na DAT 20\\nb DAT 22';
console.log(assemble(prog), CF.run(assemble(prog)).outputs);`,
      solution: `const CODES = { HALT: 0, LOAD: 1, STORE: 2, ADD: 3, SUB: 4, JUMP: 5, JZ: 6, JNEG: 7, IN: 8, OUT: 9 };
const NOARG = ['HALT', 'IN', 'OUT'];

function assemble(source) {
  const rows = [];
  const labels = {};
  for (const raw of source.split('\\n')) {
    const line = raw.replace(/;.*$/, '').trim();
    if (!line) continue;
    const parts = line.split(/\\s+/);
    if (!(parts[0].toUpperCase() in CODES) && parts[0].toUpperCase() !== 'DAT') labels[parts.shift()] = rows.length;
    rows.push({ op: (parts[0] || 'DAT').toUpperCase(), arg: parts[1] });
  }
  const value = (a) => {
    if (/^-?\\d+$/.test(a)) return Number(a);
    if (!(a in labels)) throw new Error('unknown label ' + a);
    return labels[a];
  };
  return rows.map((r) => {
    if (r.op === 'DAT') return r.arg === undefined ? 0 : value(r.arg);
    if (!(r.op in CODES)) throw new Error('unknown instruction ' + r.op);
    if (NOARG.includes(r.op)) return CODES[r.op] * 100;
    return CODES[r.op] * 100 + value(r.arg);
  });
}

const prog = 'LOAD a\\nADD b\\nOUT\\nHALT\\na DAT 20\\nb DAT 22';
console.log(assemble(prog), CF.run(assemble(prog)).outputs);`,
      tests: `
        const prog = 'LOAD a\\nADD b\\nOUT\\nHALT\\na DAT 20\\nb DAT 22';
        test('numbers', () => assertEqual(assemble(prog).join(), '104,305,900,0,20,22'));
        test('runs on CF', () => assertEqual(CF.run(assemble(prog)).outputs[0], 42));
        const loop = '        LOAD n\\nloop    OUT\\n        SUB one\\n        STORE n\\n        JZ done\\n        JUMP loop\\ndone    HALT\\nn       DAT 3\\none     DAT 1';
        test('matches CF.assemble', () => assertEqual(assemble(loop).join(), CF.assemble(loop).memory.slice(0, 9).join()));
        test('countdown', () => assertEqual(CF.run(assemble(loop)).outputs.join(), '3,2,1'));
        test('unknown instruction', () => assertThrows(() => assemble('JUMPY 3')));
        test('unknown label', () => assertThrows(() => assemble('LOAD nowhere\\nHALT')));
      `,
      hint: 'Do pass 1 and pass 2 as two loops: first collect rows and labels, then map each row to a number.'
    }
  });
})();
