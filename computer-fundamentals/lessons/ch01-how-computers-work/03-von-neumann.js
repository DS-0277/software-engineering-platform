(function () {
  var add3 = 'IN\nSTORE total\nIN\nADD total\nSTORE total\nIN\nADD total\nOUT\nHALT\ntotal DAT 0';
  var countdown = `loop  LOAD n      // ACC = n
      JZ   done   // stop when n reaches 0
      OUT         // print n
      SUB  one    // n - 1
      STORE n
      JUMP loop
done  HALT
n     DAT  0
one   DAT  1`;

  window.LESSONS.push({
    id: 'von-neumann',
    title: 'The Stored-Program Computer',
    summary: 'The 1945 idea behind almost every computer since: keep the program in the same memory as the data. The parts of the von Neumann design (CPU, memory, input/output and buses), a toy computer you can program and step through, and the bottleneck the design creates.',
    sections: [
      {
        heading: 'The stored-program idea',
        html: `
          <p>The first electronic computers were programmed by hand. To give ENIAC (1945) a new job, engineers spent days moving cables and setting thousands of switches. The program was the wiring.</p>
          <p>In 1945 John von Neumann wrote a report on the next machine, EDVAC, that described a simpler idea (shared with ENIAC's designers, Eckert and Mauchly): <b>store the program in memory, as numbers, next to the data</b>. In 1948 the Manchester "Baby" became the first computer to actually run a stored program.</p>
          <p>That one idea has huge consequences:</p>
          <ul>
            <li>Changing the program means changing numbers in memory, which takes a moment instead of days.</li>
            <li>Programs can <b>read and write other programs</b>. Compilers, installers and operating systems that load apps all depend on this.</li>
            <li>The flip side: if an attacker can sneak data into memory and trick the CPU into running it as code, the computer obeys. Many security defences (Chapter 16) exist to stop exactly that.</li>
          </ul>`
      },
      {
        heading: 'The parts',
        html: `
          <p>The von Neumann design has four parts, joined by shared wiring called <b>buses</b>:</p>
          <ul>
            <li><b>CPU:</b> the <b>control unit</b> fetches instructions and decides what to do; the <b>ALU</b> (arithmetic logic unit) does the maths and comparisons; <b>registers</b> are a handful of tiny, ultra-fast storage slots inside the CPU.</li>
            <li><b>Memory:</b> a long row of numbered cells. The number of a cell is its <b>address</b>. Instructions and data sit side by side.</li>
            <li><b>Input and output:</b> keyboards, screens, storage and network, connected to the same system.</li>
            <li><b>Buses:</b> the <b>address bus</b> carries "which cell?", the <b>data bus</b> carries the value, and the <b>control bus</b> carries "read or write?" and timing signals.</li>
          </ul>
          <p>Three registers matter most: the <b>program counter (PC)</b> holds the address of the next instruction, the <b>instruction register (IR)</b> holds the instruction being worked on, and the <b>accumulator (ACC)</b> holds the number being calculated with.</p>`
      },
      {
        heading: 'Meet the toy computer',
        html: `
          <p>This course comes with a <b>toy computer</b> that works exactly like this. It has 100 memory cells (addresses 00 to 99), each holding a number from -999 to 999, and the three registers above. Each instruction is a 3-digit number: the first digit says <i>what</i> to do and the last two say <i>which cell</i>. So <code>307</code> means "ADD the number in cell 07".</p>
          <table class="tbl">
            <tr><th>Code</th><th>Instruction</th><th>What it does</th></tr>
            <tr><td>1xx</td><td><code>LOAD xx</code></td><td>ACC = memory[xx]</td></tr>
            <tr><td>2xx</td><td><code>STORE xx</code></td><td>memory[xx] = ACC</td></tr>
            <tr><td>3xx</td><td><code>ADD xx</code></td><td>ACC = ACC + memory[xx]</td></tr>
            <tr><td>4xx</td><td><code>SUB xx</code></td><td>ACC = ACC − memory[xx]</td></tr>
            <tr><td>5xx</td><td><code>JUMP xx</code></td><td>PC = xx (go to cell xx next)</td></tr>
            <tr><td>6xx</td><td><code>JZ xx</code></td><td>if ACC is 0, PC = xx</td></tr>
            <tr><td>7xx</td><td><code>JNEG xx</code></td><td>if ACC is below 0, PC = xx</td></tr>
            <tr><td>800</td><td><code>IN</code></td><td>ACC = next input number</td></tr>
            <tr><td>900</td><td><code>OUT</code></td><td>send ACC to the output</td></tr>
            <tr><td>000</td><td><code>HALT</code></td><td>stop</td></tr>
          </table>
          <p>You write programs as text, and the kit turns names into numbers. A word at the start of a line is a <b>label</b> (a name for that cell), and <code>DAT 5</code> puts the plain number 5 in a cell. Pick a program in the widget and step through it: green cells hold instructions, blue cells hold data, and they are all in the same memory.</p>`,
        examples: [
          {
            code: `// Read three numbers and print their sum
const program = \`${add3}\`;

const r = CF.run(program, { inputs: [10, 20, 12] });
console.log('output:', r.outputs);           // [42]
console.log('steps:', r.steps);
console.log('first cells of memory:', r.memory.slice(0, 10));`
          }
        ]
      },
      {
        heading: 'Fetch, decode, execute',
        html: `
          <p>The CPU repeats one cycle, billions of times a second on a real machine:</p>
          <ol>
            <li><b>Fetch:</b> read the memory cell the PC points to into the IR, then add 1 to the PC.</li>
            <li><b>Decode:</b> split the instruction into its operation (the first digit) and its address (the last two).</li>
            <li><b>Execute:</b> do it: read or write memory, use the ALU, or change the PC for a jump.</li>
          </ol>
          <p>Jumps are what make programs interesting. <code>JZ</code> and <code>JNEG</code> let the program make <b>decisions</b> (like an <code>if</code>), and jumping back to an earlier cell makes a <b>loop</b>. The countdown below prints 3, 2, 1 by looping until the number reaches zero. Chapter 4 looks at how real CPUs speed this cycle up.</p>`,
        examples: [
          {
            code: `const countdown = \`${countdown}\`;

// put the starting number into cell "n" before running
const m = CF.machine(countdown);
m.memory[m.labels.n] = 3;
m.run();
console.log(m.outputs, 'after', m.steps, 'steps');
console.log(m.trace.slice(0, 4).map((t) => t.at + ': ' + t.text));`
          }
        ]
      },
      {
        heading: 'The von Neumann bottleneck',
        html: `
          <p>Because instructions and data share one memory and one set of buses, the CPU can only fetch one thing at a time across them. Modern CPUs can do work far faster than memory can feed them, so they often sit waiting. This is called the <b>von Neumann bottleneck</b>.</p>
          <p>Computer designers fight it in several ways, which you will meet later:</p>
          <ul>
            <li><b>Caches</b> (Chapter 4): small, very fast memories inside the CPU that keep recently used instructions and data close.</li>
            <li><b>Harvard architecture:</b> separate memories and buses for instructions and data, so both can be fetched at once. Many small microcontrollers use it, and most CPUs use a "modified Harvard" design with separate instruction and data caches.</li>
            <li><b>Wider and faster buses</b>, and fetching many bytes at once.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Thinking a program lives somewhere special: to the CPU, instructions and data are just numbers in the same memory.',
      'Forgetting that the PC moves on before the instruction runs, so a jump simply overwrites it.',
      'Letting a toy program run into its data cells: without HALT, the CPU will try to run your numbers as instructions.',
      'Assuming the CPU is always the slowest part: often it is waiting for memory.'
    ],
    recap: [
      'A stored-program computer keeps instructions and data together in memory, as numbers.',
      'The parts: CPU (control unit, ALU, registers), memory, input/output, joined by address, data and control buses.',
      'The PC holds the next instruction\'s address, the IR the current instruction, the ACC the working value.',
      'The CPU repeats fetch, decode, execute; jumps give decisions and loops.',
      'Sharing one path to memory creates the von Neumann bottleneck; caches and split instruction/data paths ease it.'
    ],
    exercises: [
      {
        id: 'vn-order',
        kind: 'scenario',
        type: 'order',
        title: 'One instruction cycle',
        instructions: '<p>Put the steps of running one instruction in order.</p>',
        items: ['Copy the cell at the PC\'s address into the IR', 'Add 1 to the PC', 'Split the instruction into operation and address', 'Carry out the operation'],
        hint: 'Fetch (two parts), decode, execute.'
      },
      {
        id: 'vn-double',
        title: 'Double it',
        instructions: `<p>Write a toy computer program (as a text string called <code>program</code>) that reads <b>one</b> number and outputs <b>twice</b> that number. You need <code>IN</code>, <code>STORE</code>, <code>ADD</code>, <code>OUT</code>, <code>HALT</code> and one data cell.</p>`,
        starter: `const program = \`
  IN
  // your instructions here
  HALT
\`;

console.log(CF.run(program, { inputs: [21] }).outputs);`,
        solution: `const program = \`
  IN
  STORE x
  ADD x
  OUT
  HALT
x DAT 0
\`;

console.log(CF.run(program, { inputs: [21] }).outputs);`,
        tests: `
          test('21 doubles to 42', () => assertEqual(CF.run(program, { inputs: [21] }).outputs.join(','), '42'));
          test('0 stays 0', () => assertEqual(CF.run(program, { inputs: [0] }).outputs.join(','), '0'));
          test('negative numbers work', () => assertEqual(CF.run(program, { inputs: [-7] }).outputs.join(','), '-14'));
          test('exactly one output', () => assertEqual(CF.run(program, { inputs: [5] }).outputs.length, 1));
        `,
        hint: 'Store the input in a data cell, then ADD that cell to the ACC, which still holds the same number.'
      },
      {
        id: 'vn-bottle',
        kind: 'scenario',
        type: 'choice',
        title: 'Waiting for memory',
        instructions: '<p>A CPU can run an instruction every 0.3 nanoseconds, but a trip to main memory takes about 80 nanoseconds. Which change helps most with this gap?</p>',
        options: [
          { text: 'A faster clock speed', why: 'The CPU would just wait faster; memory is the slow part.' },
          { text: 'A cache that keeps recently used data inside the CPU', why: 'Yes. Most accesses hit the small, fast cache instead of slow main memory.' },
          { text: 'A bigger SSD', why: 'Storage is even slower than RAM, and not part of this gap.' },
          { text: 'More input devices', why: 'Unrelated to the memory gap.' }
        ],
        answer: 1,
        hint: 'Keep what you use often close by.'
      }
    ],
    quiz: [
      { q: 'What is the key idea of the stored-program computer?', options: ['Programs are wired with cables', 'Programs are kept in memory, as numbers, alongside data', 'Programs live on punched cards only', 'Data and programs must be in separate buildings'], answer: 1, explain: 'Described in the 1945 EDVAC report.' },
      { q: 'Which register holds the address of the next instruction?', options: ['The accumulator', 'The instruction register', 'The program counter', 'The data bus'], answer: 2, explain: 'The PC is updated on every fetch and by jumps.' },
      { q: 'On the toy computer, what does 512 mean?', options: ['ADD cell 12', 'JUMP to cell 12', 'STORE into cell 12', 'Output 512'], answer: 1, explain: 'First digit 5 = JUMP, address 12.' },
      { q: 'Which part does the arithmetic?', options: ['The control unit', 'The ALU', 'The address bus', 'Memory'], answer: 1, explain: 'Arithmetic logic unit.' },
      { q: 'What makes a loop possible?', options: ['A jump back to an earlier instruction', 'A bigger memory', 'The OUT instruction', 'HALT'], answer: 0, explain: 'A conditional jump decides when to stop.' },
      { q: 'The von Neumann bottleneck is…', options: ['A shortage of instructions', 'The CPU waiting because instructions and data share one path to memory', 'A broken power supply', 'Too many registers'], answer: 1, explain: 'Caches and split paths reduce it.' }
    ],
    project: {
      id: 'vn-project',
      title: 'Count down from any number',
      instructions: `<p>Write a toy computer program called <code>program</code> that <b>reads one number</b> with <code>IN</code> and then outputs every number from it down to 1. For an input of 4 the outputs are <code>4, 3, 2, 1</code>. For an input of 0, there is no output at all.</p>
        <p>You will need a loop: a label at the top, a <code>JZ</code> to leave when the counter reaches 0, and a <code>JUMP</code> back. Keep the counter in a data cell, and a cell holding <code>1</code> to subtract.</p>`,
      starter: `const program = \`
      IN
      STORE n
loop  LOAD n
      // leave the loop when n is 0
      // output n, subtract one, store it, jump back
done  HALT
n     DAT 0
one   DAT 1
\`;

console.log(CF.run(program, { inputs: [4] }).outputs);`,
      solution: `const program = \`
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
one   DAT 1
\`;

console.log(CF.run(program, { inputs: [4] }).outputs);`,
      tests: `
        test('counts down from 4', () => assertEqual(CF.run(program, { inputs: [4] }).outputs.join(','), '4,3,2,1'));
        test('counts down from 1', () => assertEqual(CF.run(program, { inputs: [1] }).outputs.join(','), '1'));
        test('no output for 0', () => assertEqual(CF.run(program, { inputs: [0] }).outputs.length, 0));
        test('works for 25', () => { const o = CF.run(program, { inputs: [25] }).outputs; assertEqual(o.length, 25); assertEqual(o[0], 25); assertEqual(o[24], 1); });
        test('the machine halts', () => assert(CF.run(program, { inputs: [3] }).halted, 'program did not reach HALT'));
      `,
      hint: 'Inside the loop: LOAD n, JZ done, OUT, SUB one, STORE n, JUMP loop.'
    }
  });
})();
