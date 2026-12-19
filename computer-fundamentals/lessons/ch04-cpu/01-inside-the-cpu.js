(function () {
  window.LESSONS.push({
    id: 'inside-the-cpu',
    title: 'Inside the CPU',
    summary: 'What a processor actually contains and how it runs a program: the control unit, the ALU, registers such as the program counter and the flags, the fetch, decode and execute cycle in a real chip, and a tour of a modern processor die with its cores, caches, memory controller and graphics.',
    sections: [
      {
        heading: 'What the CPU does',
        html: `
          <p>The <b>CPU</b> (central processing unit, or processor) is the part of the computer that follows a program's instructions. It does not "understand" your spreadsheet or game. It only does very simple things, extremely quickly:</p>
          <ul>
            <li><b>Move</b> numbers: copy a value from memory into the CPU, or from the CPU back to memory.</li>
            <li><b>Calculate</b>: add, subtract, multiply, compare, AND, OR, shift.</li>
            <li><b>Decide</b>: jump to a different instruction if a result was zero, negative, or smaller.</li>
          </ul>
          <p>A modern laptop CPU does several billion of these steps every second, on several cores at once. Every app you use, from a browser to a game, is built from millions of these tiny steps. You already met this design with the toy computer in Chapter 1; this chapter looks at how real processors make it fast.</p>`
      },
      {
        heading: 'The parts of a CPU core',
        html: `
          <p>One <b>core</b> is one complete instruction-following engine. Each core has:</p>
          <table class="tbl">
            <tr><th>Part</th><th>What it does</th></tr>
            <tr><td><b>Control unit</b></td><td>Reads each instruction, works out what it means, and sends the signals that make the other parts do it.</td></tr>
            <tr><td><b>ALU</b> (arithmetic logic unit)</td><td>Adds, subtracts, compares and does logic on whole numbers. Built from the adders and gates of Chapter 3.</td></tr>
            <tr><td><b>FPU and vector units</b></td><td>Do maths on decimal (floating-point) numbers, and on many numbers at once (for example 8 additions in one instruction, called SIMD).</td></tr>
            <tr><td><b>Registers</b></td><td>A handful of tiny, ultra-fast storage slots inside the core. An x86-64 core has 16 general-purpose registers of 64 bits; an ARM64 core has 31.</td></tr>
            <tr><td><b>Program counter</b> (PC)</td><td>A register holding the address of the next instruction. Called the <i>instruction pointer</i> (IP or RIP) on Intel and AMD chips.</td></tr>
            <tr><td><b>Flags</b> (status register)</td><td>Single bits the ALU sets after each operation: zero, negative, carry, overflow. Conditional jumps read them.</td></tr>
            <tr><td><b>Load and store units</b></td><td>Fetch data from memory (through the caches) and write results back.</td></tr>
          </table>
          <p>Registers matter because they are the only place the ALU can work on directly. A typical program constantly loads values from memory into registers, works on them, and stores the results back.</p>`
      },
      {
        heading: 'Fetch, decode, execute in a real chip',
        html: `
          <p>Every core repeats the same cycle you stepped through on the toy computer:</p>
          <ol>
            <li><b>Fetch:</b> read the instruction at the address in the program counter, then move the PC to the next instruction.</li>
            <li><b>Decode:</b> the control unit splits the instruction's bits into an operation (say ADD) and its operands (which registers, or which memory address).</li>
            <li><b>Execute:</b> the ALU or another unit does the work, and the result is written to a register or memory. Flags are updated.</li>
          </ol>
          <p>A real instruction is a pattern of bits, just like the toy computer's 3-digit numbers. On ARM64, every instruction is exactly 32 bits. On x86-64, instructions vary from 1 to 15 bytes, which makes decoding harder (more on that in the instruction sets lesson).</p>
          <p>A jump is simply an instruction that writes a new value into the program counter. That is how loops, <code>if</code> statements and function calls work underneath.</p>`,
        examples: [
          {
            code: `// The toy computer from Chapter 1 runs the same cycle. Watch the PC and the accumulator.
const result = CF.run(\`
      IN
      STORE n
loop  LOAD n
      JZ done
      OUT
      SUB one
      STORE n
      JUMP loop
done  HALT
n     DAT 0
one   DAT 1\`, { inputs: [3] });

for (const t of result.trace.slice(0, 8)) {
  console.log('cell', t.at, '  ', t.text.padEnd(9), ' ACC =', t.acc, '  next PC =', t.pc);
}
console.log('outputs:', result.outputs.join(' '), ' after', result.steps, 'instructions');`
          }
        ],
        tip: 'A "64-bit CPU" means its general registers and memory addresses are 64 bits wide. It can work on 64-bit numbers in one step and address far more than 4 GB of memory.'
      },
      {
        heading: 'A real processor chip',
        html: `
          <p>The CPU you buy is a <b>package</b>: a small board with a metal lid (the heat spreader) on top and hundreds or thousands of contacts underneath. Under the lid is the <b>die</b>, a sliver of silicon roughly the size of a fingernail holding billions of transistors. Some modern processors combine several smaller dies, called <b>chiplets</b>, in one package.</p>
          <p>On a modern die you will find:</p>
          <ul>
            <li>Several <b>cores</b>, each with its own small level-1 and level-2 caches.</li>
            <li>A large shared <b>level-3 cache</b> (lesson 4).</li>
            <li>A <b>memory controller</b> that talks to the RAM.</li>
            <li>Often an <b>integrated GPU</b> for graphics (Chapter 5), and on newer chips an <b>NPU</b> for AI work.</li>
            <li><b>I/O</b> links: PCIe lanes for the graphics card and SSD, USB and display controllers.</li>
          </ul>
          <p>Desktop processors sit in a <b>socket</b> on the motherboard (so they can be swapped); laptop and phone processors are usually soldered on. Phones and Apple Silicon Macs go further and put almost the whole computer on one chip, called a <b>system on a chip</b> (SoC).</p>`
      }
    ],
    mistakes: [
      'Thinking the CPU "understands" programs: it only moves numbers, does arithmetic and jumps.',
      'Confusing registers with RAM: registers are a few dozen slots inside each core; RAM is gigabytes outside the CPU.',
      'Thinking a CPU is one core: almost every processor today has several.',
      'Thinking jumps are special magic: a jump just writes a new address into the program counter.'
    ],
    recap: [
      'A CPU core has a control unit, an ALU, floating-point and vector units, registers, a program counter and flags.',
      'Each core repeats fetch, decode, execute billions of times a second.',
      'Registers are the fastest storage of all; programs load data into them, work on it and store it back.',
      'A processor package holds one or more dies with several cores, caches, a memory controller and often a GPU and NPU.'
    ],
    exercises: [
      {
        id: 'cpu-order',
        kind: 'scenario',
        type: 'order',
        title: 'One instruction, start to finish',
        instructions: '<p>Put the steps for running <code>ADD r1, r2</code> in order.</p>',
        items: ['Read the instruction at the address in the program counter', 'Move the program counter on to the next instruction', 'Decode the bits: operation ADD, registers r1 and r2', 'The ALU adds the two registers', 'Write the result into r1 and update the flags'],
        hint: 'Fetch (two steps), decode, execute, write back.'
      },
      {
        id: 'cpu-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which part does it?',
        instructions: '<p>Which part of the core handles each job?</p>',
        buckets: ['Control unit', 'ALU', 'Registers', 'Program counter'],
        items: [
          { text: 'Works out that the bits 0x8B mean "copy"', bucket: 'Control unit', why: 'Decoding is the control unit\'s job.' },
          { text: 'Compares two numbers to see which is bigger', bucket: 'ALU', why: 'A compare is a subtraction that only keeps the flags.' },
          { text: 'Holds the two numbers being added right now', bucket: 'Registers', why: 'The ALU works on registers.' },
          { text: 'Knows where the next instruction is', bucket: 'Program counter', why: 'It holds that address.' },
          { text: 'Sends signals telling memory to read', bucket: 'Control unit', why: 'It co-ordinates the other parts.' },
          { text: 'Changes when a jump is taken', bucket: 'Program counter', why: 'A jump writes a new address into the PC.' }
        ],
        hint: 'Decide, calculate, hold, point.'
      },
      {
        id: 'cpu-code',
        title: 'Fetch and decode',
        instructions: `<p>The toy computer stores instructions as 3-digit numbers: the first digit is the operation, the last two are the address. Write <code>fetchDecode(memory, pc)</code> that reads the word at <code>pc</code> and returns <code>{ op, addr, nextPc }</code>, where <code>op</code> is the name from <code>NAMES</code> and <code>nextPc</code> is <code>pc + 1</code>, wrapping from 99 back to 0. IN (800) and OUT (900) have address 0.</p>`,
        starter: `const NAMES = ['HALT', 'LOAD', 'STORE', 'ADD', 'SUB', 'JUMP', 'JZ', 'JNEG', 'IN', 'OUT'];

function fetchDecode(memory, pc) {
}

console.log(fetchDecode([307, 0, 0], 0));`,
        solution: `const NAMES = ['HALT', 'LOAD', 'STORE', 'ADD', 'SUB', 'JUMP', 'JZ', 'JNEG', 'IN', 'OUT'];

function fetchDecode(memory, pc) {
  const word = memory[pc];                 // fetch
  return {
    op: NAMES[Math.floor(word / 100)],     // decode: first digit
    addr: word % 100,                      // last two digits
    nextPc: (pc + 1) % 100
  };
}

console.log(fetchDecode([307, 0, 0], 0));`,
        tests: `
          test('ADD 07', () => { const r = fetchDecode([307], 0); assertEqual(r.op, 'ADD'); assertEqual(r.addr, 7); assertEqual(r.nextPc, 1); });
          test('reads at the PC', () => assertEqual(fetchDecode([0, 0, 512], 2).op, 'JUMP'));
          test('IN has address 0', () => { const r = fetchDecode([800], 0); assertEqual(r.op, 'IN'); assertEqual(r.addr, 0); });
          test('PC wraps after 99', () => { const m = new Array(100).fill(0); m[99] = 900; assertEqual(fetchDecode(m, 99).nextPc, 0); });
          test('matches the CF kit', () => assertEqual(fetchDecode([CF.assemble('STORE 42').memory[0]], 0).addr, 42));
        `,
        hint: 'Math.floor(word / 100) gives the first digit and word % 100 the last two.'
      }
    ],
    quiz: [
      { q: 'What does the program counter hold?', options: ['The number of programs running', 'The address of the next instruction', 'The result of the last addition', 'The clock speed'], answer: 1, explain: 'Intel calls it the instruction pointer.' },
      { q: 'Which part decodes instructions and directs the others?', options: ['The ALU', 'The control unit', 'The cache', 'The GPU'], answer: 1, explain: 'It turns instruction bits into control signals.' },
      { q: 'Where does the ALU get the numbers it works on?', options: ['Straight from the SSD', 'From registers', 'From the keyboard', 'From the GPU'], answer: 1, explain: 'Data is loaded into registers first.' },
      { q: 'What does the zero flag record?', options: ['Whether the CPU is off', 'Whether the last result was zero', 'Whether memory is empty', 'The number of cores'], answer: 1, explain: 'Conditional jumps such as "jump if zero" read it.' },
      { q: 'How does a loop work at the machine level?', options: ['The CPU repeats the program automatically', 'A jump instruction writes an earlier address into the program counter', 'The OS restarts the program', 'The cache remembers it'], answer: 1, explain: 'Jumps change the PC.' },
      { q: 'A system on a chip (SoC)…', options: ['Is a CPU with one core', 'Puts the CPU, GPU, memory controller and more on one chip', 'Is a kind of socket', 'Only exists in desktops'], answer: 1, explain: 'Phones and Apple Silicon Macs use SoCs.' }
    ],
    project: {
      id: 'cpu-project',
      title: 'A register CPU with flags',
      instructions: `<p>Build a tiny CPU with four registers <code>a b c d</code>, a program counter and two flags, <b>Z</b> (zero) and <b>N</b> (negative). A program is an array of instructions such as <code>['MOV', 'a', 5]</code>. Write <code>run(program, maxSteps = 1000)</code> that runs the fetch, decode, execute loop and returns <code>{ out, regs, steps }</code>.</p>
        <table class="tbl">
          <tr><th>Instruction</th><th>Meaning</th></tr>
          <tr><td><code>['MOV', r, x]</code></td><td>r = x, where x is a number or a register name</td></tr>
          <tr><td><code>['ADD', r, x]</code> / <code>['SUB', r, x]</code></td><td>r = r + x / r − x, and set Z and N from the result</td></tr>
          <tr><td><code>['CMP', r, x]</code></td><td>work out r − x and set Z and N, but do not store it</td></tr>
          <tr><td><code>['JMP', i]</code> / <code>['JZ', i]</code> / <code>['JNZ', i]</code> / <code>['JLT', i]</code></td><td>jump to instruction i always / if Z / if not Z / if N</td></tr>
          <tr><td><code>['OUT', r]</code></td><td>append register r to <code>out</code></td></tr>
          <tr><td><code>['HALT']</code></td><td>stop</td></tr>
        </table>
        <p>Throw an error if the program runs for more than <code>maxSteps</code> instructions. <code>steps</code> counts the instructions run, including HALT.</p>`,
      starter: `function run(program, maxSteps = 1000) {
  const regs = { a: 0, b: 0, c: 0, d: 0 };
  const flags = { Z: false, N: false };
  const out = [];
  let pc = 0, steps = 0;
  // your fetch, decode, execute loop here
  return { out, regs, steps };
}

// count down from 3
console.log(run([['MOV', 'a', 3], ['OUT', 'a'], ['SUB', 'a', 1], ['JNZ', 1], ['HALT']]));`,
      solution: `function run(program, maxSteps = 1000) {
  const regs = { a: 0, b: 0, c: 0, d: 0 };
  const flags = { Z: false, N: false };
  const out = [];
  let pc = 0, steps = 0;
  const val = (x) => (typeof x === 'number' ? x : regs[x]);
  const setFlags = (v) => { flags.Z = v === 0; flags.N = v < 0; };
  while (true) {
    if (steps >= maxSteps) throw new Error('too many steps');
    const [op, p, q] = program[pc];      // fetch
    pc++;
    steps++;
    switch (op) {                         // decode and execute
      case 'MOV': regs[p] = val(q); break;
      case 'ADD': regs[p] += val(q); setFlags(regs[p]); break;
      case 'SUB': regs[p] -= val(q); setFlags(regs[p]); break;
      case 'CMP': setFlags(regs[p] - val(q)); break;
      case 'JMP': pc = p; break;
      case 'JZ': if (flags.Z) pc = p; break;
      case 'JNZ': if (!flags.Z) pc = p; break;
      case 'JLT': if (flags.N) pc = p; break;
      case 'OUT': out.push(regs[p]); break;
      case 'HALT': return { out, regs, steps };
    }
  }
}

console.log(run([['MOV', 'a', 3], ['OUT', 'a'], ['SUB', 'a', 1], ['JNZ', 1], ['HALT']]));`,
      tests: `
        test('countdown', () => assertEqual(run([['MOV', 'a', 3], ['OUT', 'a'], ['SUB', 'a', 1], ['JNZ', 1], ['HALT']]).out.join(' '), '3 2 1'));
        test('steps are counted', () => assertEqual(run([['MOV', 'a', 3], ['OUT', 'a'], ['SUB', 'a', 1], ['JNZ', 1], ['HALT']]).steps, 11));
        test('MOV from a register', () => assertEqual(run([['MOV', 'a', 7], ['MOV', 'b', 'a'], ['ADD', 'b', 'a'], ['HALT']]).regs.b, 14));
        test('CMP does not store', () => { const r = run([['MOV', 'a', 5], ['CMP', 'a', 9], ['HALT']]); assertEqual(r.regs.a, 5); });
        test('JLT after CMP', () => assertEqual(run([['MOV', 'a', 2], ['CMP', 'a', 9], ['JLT', 5], ['MOV', 'b', 1], ['HALT'], ['MOV', 'b', 2], ['HALT']]).regs.b, 2));
        test('multiply 6 by 4 with a loop', () => assertEqual(run([['MOV', 'a', 6], ['MOV', 'b', 4], ['MOV', 'c', 0], ['ADD', 'c', 'a'], ['SUB', 'b', 1], ['JNZ', 3], ['OUT', 'c'], ['HALT']]).out[0], 24));
        test('endless loop is stopped', () => assertThrows(() => run([['JMP', 0]], 50)));
      `,
      hint: 'Inside a while loop: check the step limit, read program[pc], add 1 to pc and steps, then switch on the operation. A helper val(x) returns x if it is a number or regs[x] if it is a name.'
    }
  });
})();
