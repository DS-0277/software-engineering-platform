(function () {
  window.LESSONS.push({
    id: 'program-the-toy-computer',
    title: 'Capstone: Program the Toy Computer',
    summary: 'Bring Chapters 1, 4 and 12 together by writing real programs for the course\'s toy stored-program computer: reading input, looping, branching and keeping running totals, then reasoning about how many steps (cycles) they take.',
    sections: [
      {
        heading: 'The machine, one more time',
        html: `
          <p>The toy computer from Chapter 1 has 100 memory cells, an accumulator (ACC), a program counter (PC) and ten instructions:</p>
          <table class="tbl">
            <tr><th>Instruction</th><th>Effect</th></tr>
            <tr><td><code>LOAD x</code> / <code>STORE x</code></td><td>ACC = memory[x] / memory[x] = ACC</td></tr>
            <tr><td><code>ADD x</code> / <code>SUB x</code></td><td>ACC = ACC ± memory[x]</td></tr>
            <tr><td><code>JUMP x</code></td><td>go to x</td></tr>
            <tr><td><code>JZ x</code> / <code>JNEG x</code></td><td>go to x if ACC is zero / negative</td></tr>
            <tr><td><code>IN</code> / <code>OUT</code></td><td>read the next input into ACC / output ACC</td></tr>
            <tr><td><code>HALT</code></td><td>stop</td></tr>
            <tr><td><code>name DAT n</code></td><td>a memory cell called <i>name</i> holding n</td></tr>
          </table>
          <p>In your code, <code>CF.run(source, { inputs: [...] })</code> assembles and runs a program and returns <code>{ outputs, acc, steps, halted }</code>.</p>`
      },
      {
        heading: 'Patterns every program uses',
        html: `
          <ul>
            <li><b>Read and keep</b>: <code>IN</code> then <code>STORE a</code>.</li>
            <li><b>Loop</b>: a label at the top, <code>JUMP top</code> at the bottom, and a condition (<code>JZ done</code>) to leave.</li>
            <li><b>Compare</b>: there is no "greater than", so compute <code>b - a</code> and use <code>JNEG</code>: if the result is negative, a was bigger.</li>
            <li><b>Count</b>: a counter cell, a <code>one DAT 1</code> constant, and <code>ADD one</code> / <code>SUB one</code>.</li>
            <li><b>Sentinel input</b>: stop when a special value (like 0) arrives.</li>
          </ul>
          <p>These are the same building blocks a compiler produces from <code>if</code>, <code>while</code> and variables (Chapter 12).</p>`
      },
      {
        heading: 'A worked example: add up a list',
        html: `
          <pre><code>loop   IN          ; read the next number
       JZ done     ; 0 means "no more numbers"
       ADD total   ; ACC = number + total
       STORE total
       JUMP loop
done   LOAD total
       OUT
       HALT
total  DAT 0</code></pre>
          <p>With inputs 5, 7, 30, 0 it outputs 42. Count the steps: each number costs 5 instructions, the final 0 costs 2, and the ending costs 3, so 3 numbers take 3 × 5 + 2 + 3 = 20 steps. Real CPUs do the same accounting in cycles (Chapter 4).</p>`
      },
      {
        heading: 'Debugging a toy program',
        html: `
          <ul>
            <li>Trace it by hand: write PC, ACC and the changed cell after each step. The trace from <code>CF.run</code> does this for you.</li>
            <li>Watch for <b>off-by-one</b> loops and forgetting to <code>STORE</code> a result.</li>
            <li>Data placed before <code>HALT</code> gets executed as instructions: keep <code>DAT</code> cells after the code (the stored-program trap from Chapter 1).</li>
            <li>A program that never halts hits the step limit: check that the loop condition can actually become true.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Putting DAT cells before the code, so they run as instructions.',
      'Forgetting STORE after ADD, so the total is lost.',
      'Comparing with SUB but jumping on the wrong sign.',
      'A loop whose exit condition can never be true.',
      'Not counting the steps of the final pass.'
    ],
    recap: [
      'Ten instructions are enough for input, loops, decisions and output.',
      'Compare with SUB and JNEG; leave loops with JZ.',
      'Data lives in the same memory as code: keep it after HALT.',
      'Step counts are the toy version of CPU cycles.',
      'Trace PC and ACC to debug.'
    ],
    exercises: [
      {
        id: 'ctoy-max',
        title: 'The larger of two',
        instructions: `<p>Write a toy program in the string <code>program</code> that reads two numbers and outputs the <b>larger</b> one (either if equal), then halts.</p>`,
        starter: `const program = \`
       IN
       STORE a
       ; your code here
       HALT
a      DAT 0
b      DAT 0
\`;

console.log(CF.run(program, { inputs: [12, 30] }).outputs);`,
        solution: `const program = \`
       IN
       STORE a
       IN
       STORE b
       SUB a      ; ACC = b - a
       JNEG agt   ; negative means a is bigger
       LOAD b
       OUT
       HALT
agt    LOAD a
       OUT
       HALT
a      DAT 0
b      DAT 0
\`;

console.log(CF.run(program, { inputs: [12, 30] }).outputs);`,
        tests: `
          test('second larger', () => assertEqual(CF.run(program, { inputs: [12, 30] }).outputs, [30]));
          test('first larger', () => assertEqual(CF.run(program, { inputs: [50, 8] }).outputs, [50]));
          test('equal', () => assertEqual(CF.run(program, { inputs: [7, 7] }).outputs, [7]));
          test('halts', () => assertEqual(CF.run(program, { inputs: [1, 2] }).halted, true));
        `,
        hint: 'Store both, compute b - a, and JNEG to the branch that outputs a.'
      },
      {
        id: 'ctoy-count',
        title: 'Count down',
        instructions: `<p>Write a toy program in <code>program</code> that reads a number n (1 to 50) and outputs n, n−1, …, 1, then halts.</p>`,
        starter: `const program = \`
       IN
       STORE n
       ; your code here
       HALT
n      DAT 0
one    DAT 1
\`;

console.log(CF.run(program, { inputs: [4] }).outputs);`,
        solution: `const program = \`
       IN
       STORE n
loop   LOAD n
       OUT
       SUB one
       STORE n
       JZ done
       JUMP loop
done   HALT
n      DAT 0
one    DAT 1
\`;

console.log(CF.run(program, { inputs: [4] }).outputs);`,
        tests: `
          test('four', () => assertEqual(CF.run(program, { inputs: [4] }).outputs, [4, 3, 2, 1]));
          test('one', () => assertEqual(CF.run(program, { inputs: [1] }).outputs, [1]));
          test('twelve', () => assertEqual(CF.run(program, { inputs: [12] }).outputs.length, 12));
        `,
        hint: 'Output n, subtract one, store, leave on zero, else jump back.'
      },
      {
        id: 'ctoy-steps',
        kind: 'estimate',
        title: 'How many steps?',
        instructions: '<p>Using the "add up a list" program from this lesson, how many steps does it take for 10 numbers followed by the 0?</p>',
        answer: 55,
        range: [55, 55],
        unit: 'steps',
        steps: ['Each number: IN, JZ, ADD, STORE, JUMP = 5 steps; 10 × 5 = 50.', 'The final 0: IN, JZ = 2 steps.', 'The ending: LOAD, OUT, HALT = 3 steps.', '50 + 2 + 3 = 55.'],
        hint: 'Count instructions per pass, then add the last pass and the ending.'
      }
    ],
    quiz: [
      { q: 'How does the toy computer compare two numbers?', options: ['With a GREATER instruction', 'Subtract one from the other and check the sign with JNEG', 'It cannot', 'With OUT'], answer: 1, explain: 'Real CPUs use flags set by subtraction too.' },
      { q: 'Why should DAT cells come after HALT?', options: ['Style only', 'Otherwise the CPU runs the data as instructions', 'They are faster there', 'The assembler requires it'], answer: 1, explain: 'Code and data share memory.' },
      { q: 'A loop never stops. The likely cause is…', options: ['A slow CPU', 'An exit condition that never becomes true', 'Too much memory', 'The OUT instruction'], answer: 1, explain: 'Check the JZ/JNEG logic.' },
      { q: 'What does a sentinel value do?', options: ['Encrypts input', 'Marks the end of the input', 'Speeds up the CPU', 'Stores the program'], answer: 1, explain: 'Like 0 in the sum program.' },
      { q: 'High-level if and while statements become…', options: ['Nothing', 'Compares and jumps in machine code', 'HTML', 'Files'], answer: 1, explain: 'Exactly what a compiler emits (Chapter 12).' }
    ],
    project: {
      id: 'ctoy-project',
      title: 'Average and maximum',
      instructions: `<p>Write a toy program in <code>program</code> that reads positive numbers until a 0, then outputs <b>three</b> values: the count of numbers, their total, and the largest. (The toy has no division, so the "average" is left to the reader: total ÷ count.) Assume at least one number before the 0.</p>`,
      starter: `const program = \`
loop   IN
       JZ done
       ; your code here
       JUMP loop
done   HALT
count  DAT 0
total  DAT 0
max    DAT 0
one    DAT 1
x      DAT 0
\`;

console.log(CF.run(program, { inputs: [4, 19, 7, 0] }).outputs);`,
      solution: `const program = \`
loop   IN
       JZ done
       STORE x
       ADD total
       STORE total
       LOAD count
       ADD one
       STORE count
       LOAD x
       SUB max      ; x - max
       JNEG loop    ; smaller: nothing to do
       LOAD x
       STORE max
       JUMP loop
done   LOAD count
       OUT
       LOAD total
       OUT
       LOAD max
       OUT
       HALT
count  DAT 0
total  DAT 0
max    DAT 0
one    DAT 1
x      DAT 0
\`;

console.log(CF.run(program, { inputs: [4, 19, 7, 0] }).outputs);`,
      tests: `
        test('three numbers', () => assertEqual(CF.run(program, { inputs: [4, 19, 7, 0] }).outputs, [3, 30, 19]));
        test('one number', () => assertEqual(CF.run(program, { inputs: [42, 0] }).outputs, [1, 42, 42]));
        test('max last', () => assertEqual(CF.run(program, { inputs: [1, 2, 3, 99, 0] }).outputs, [4, 105, 99]));
        test('halts', () => assertEqual(CF.run(program, { inputs: [5, 0] }).halted, true));
      `,
      hint: 'Keep x in a cell; update total and count; compare x with max using SUB and JNEG.'
    }
  });
})();
