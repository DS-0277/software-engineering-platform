(function () {
  window.LESSONS.push({
    id: 'levels-of-language',
    title: 'From Your Code to Machine Code',
    summary: 'Why programs need translating: machine code is the only thing a CPU runs, assembly is machine code with names, and high-level languages trade control for convenience. Then the three ways to translate (assemble, compile, interpret) and how real languages mix them.',
    sections: [
      {
        heading: 'The CPU only speaks one language',
        html: `
          <p>A CPU runs <b>machine code</b>: instructions stored as numbers, in the format of its <b>instruction set</b> (x86-64, ARM, RISC-V, Chapter 4). On our toy computer from Chapter 1, the number <code>307</code> means "add the value in cell 07 to the accumulator". On a real ARM chip, adding two registers is a 32-bit pattern such as <code>0x8B020020</code>.</p>
          <p>Nobody wants to write programs as numbers. So every program you have ever used was written in some other language and <b>translated</b> into machine code by another program. This chapter is about those translators.</p>`
      },
      {
        heading: 'Levels of language',
        html: `
          <table class="tbl">
            <tr><th>Level</th><th>Example: add two numbers</th><th>Who uses it</th></tr>
            <tr><td><b>Machine code</b></td><td><code>107 308 209</code></td><td>The CPU. Almost nobody writes it by hand.</td></tr>
            <tr><td><b>Assembly</b></td><td><code>LOAD a</code> / <code>ADD b</code> / <code>STORE total</code></td><td>Writers of tiny, speed-critical or hardware-facing code; reading compiler output.</td></tr>
            <tr><td><b>Systems languages</b></td><td><code>int total = a + b;</code> (C, C++, Rust, Go)</td><td>Operating systems, browsers, game engines, databases.</td></tr>
            <tr><td><b>High-level languages</b></td><td><code>total = a + b</code> (Python, JavaScript, Ruby)</td><td>Websites, scripts, data science, apps.</td></tr>
          </table>
          <p>Going up, you write less and get more done per line, and the same code can run on different CPUs. Going down, you get more control over memory and speed. One line of Python can turn into hundreds of machine instructions.</p>`
      },
      {
        heading: 'Three ways to translate',
        html: `
          <ul>
            <li>An <b>assembler</b> turns assembly into machine code, almost one line per instruction (lesson 2).</li>
            <li>A <b>compiler</b> translates a whole program, <b>ahead of time</b>, into another language, usually machine code. You run the output, not the source (lesson 3).</li>
            <li>An <b>interpreter</b> reads the program and carries it out directly, statement by statement, every time it runs (lesson 4).</li>
          </ul>
          <p>An everyday comparison: a compiler is a translator who turns a whole book into English once, so readers never need the translator again. An interpreter is a live interpreter at a meeting, translating each sentence as it is spoken, every meeting.</p>
          <table class="tbl">
            <tr><th></th><th>Compiled ahead of time</th><th>Interpreted</th></tr>
            <tr><td>Start-up</td><td>Fast: the work is already done</td><td>Begins straight away, no build step</td></tr>
            <tr><td>Running speed</td><td>Usually fastest</td><td>Usually slower</td></tr>
            <tr><td>Errors found</td><td>Many before the program runs</td><td>Often only when that line runs</td></tr>
            <tr><td>What you ship</td><td>A program for one OS and CPU</td><td>The source; users need the interpreter</td></tr>
          </table>`
      },
      {
        heading: 'Real languages mix them',
        html: `
          <p>"Compiled language" and "interpreted language" are really descriptions of the usual <b>implementation</b>, not of the language itself. Most modern languages combine both:</p>
          <ul>
            <li><b>C, C++, Rust, Go, Swift</b>: compiled ahead of time to machine code.</li>
            <li><b>Java, C#, Kotlin</b>: compiled to <b>bytecode</b> (instructions for a virtual CPU), which a virtual machine then runs, compiling the busy parts to machine code while the program runs (<b>JIT</b>, lesson 5).</li>
            <li><b>Python</b> (the usual CPython): compiled to bytecode automatically, then the bytecode is interpreted.</li>
            <li><b>JavaScript</b>: browsers parse it, interpret it at first, and JIT-compile the hot parts.</li>
            <li><b>TypeScript</b>: <b>transpiled</b> (compiled to another high-level language) into JavaScript.</li>
          </ul>`
      },
      {
        heading: 'Why it matters to you',
        html: `
          <ul>
            <li>It explains <b>errors</b>: a compile error means the translator could not understand your code; a runtime error means it ran and something went wrong.</li>
            <li>It explains <b>speed</b>: why a C program may run 10 to 100 times faster than the same loop in plain Python, and why Python libraries such as NumPy do the heavy work in compiled C.</li>
            <li>It explains <b>portability</b>: why an <code>.exe</code> runs only on Windows, while a Python script runs anywhere Python is installed (Chapter 11).</li>
            <li>It explains <b>security</b> updates for compilers and runtimes, and why browsers constantly update their JavaScript engines.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Saying a language "is" compiled or interpreted: it is the implementation that decides.',
      'Thinking interpreted code is never compiled: Python and JavaScript both compile to bytecode or machine code behind the scenes.',
      'Assuming assembly is one universal language: each instruction set has its own.',
      'Expecting a compiled program to run on a different OS or CPU.'
    ],
    recap: [
      'CPUs run only machine code for their own instruction set.',
      'Levels: machine code, assembly, systems languages, high-level languages.',
      'Assemblers translate assembly; compilers translate whole programs ahead of time; interpreters run code directly.',
      'Most real languages mix them: bytecode, virtual machines, JIT compilers, transpilers.',
      'This explains errors, speed, portability and updates.'
    ],
    exercises: [
      {
        id: 'lvl-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'How is it usually run?',
        instructions: '<p>Sort each language by how its main implementation usually runs it.</p>',
        buckets: ['Compiled ahead of time to machine code', 'Compiled to bytecode for a virtual machine', 'Transpiled to another language'],
        items: [
          { text: 'C', bucket: 'Compiled ahead of time to machine code', why: 'gcc or clang produce machine code.' },
          { text: 'Rust', bucket: 'Compiled ahead of time to machine code', why: 'Its compiler uses LLVM to make machine code.' },
          { text: 'Java', bucket: 'Compiled to bytecode for a virtual machine', why: 'javac makes .class files for the JVM.' },
          { text: 'C#', bucket: 'Compiled to bytecode for a virtual machine', why: 'Compiled to .NET intermediate language.' },
          { text: 'TypeScript', bucket: 'Transpiled to another language', why: 'tsc outputs JavaScript.' },
          { text: 'Go', bucket: 'Compiled ahead of time to machine code', why: 'One machine-code file per OS and CPU.' }
        ],
        hint: 'What file does the build produce?'
      },
      {
        id: 'lvl-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Which error is it?',
        instructions: '<p>A Python program runs for ten minutes, then stops with <code>NameError: name \'totl\' is not defined</code> on line 400. A friend says "Python should have caught that typo before starting". Why did it not?</p>',
        options: [
          { text: 'Python checks names only when that line actually runs, so a typo in a rarely used line is found late', why: 'Correct. Python checks grammar up front, but names are looked up at run time.' },
          { text: 'Python has a bug', why: 'This is how the language works.' },
          { text: 'The computer was too slow', why: 'Speed is not the issue.' },
          { text: 'Line 400 is too long', why: 'Length is not the issue.' }
        ],
        answer: 0,
        hint: 'When does an interpreter look up a name?'
      },
      {
        id: 'lvl-code',
        title: 'Read machine code',
        instructions: `<p>The toy computer from Chapter 1 (<code>CF</code>) stores each instruction as a 3-digit number: the first digit is the operation and the last two the address. Write <code>decode(words)</code> that turns an array of numbers into assembly text using <code>CF.disassemble</code>, one instruction per line, stopping after the first <code>HALT</code> (0). Then write <code>expand(source)</code> that assembles source with <code>CF.assemble</code> and returns how many memory cells it fills (its <code>size</code>).</p>`,
        starter: `function decode(words) {
}

function expand(source) {
}

console.log(decode([107, 308, 902, 0, 5]));
console.log(expand('LOAD a\\nADD b\\nOUT\\nHALT\\na DAT 2\\nb DAT 3'));`,
        solution: `function decode(words) {
  const out = [];
  for (const w of words) {
    out.push(CF.disassemble(w));
    if (w === 0) break;
  }
  return out.join('\\n');
}

function expand(source) {
  return CF.assemble(source).size;
}

console.log(decode([107, 308, 902, 0, 5]));
console.log(expand('LOAD a\\nADD b\\nOUT\\nHALT\\na DAT 2\\nb DAT 3'));`,
        tests: `
          test('decode', () => assertEqual(decode([107, 308, 900, 0, 5]), 'LOAD 07\\nADD 08\\nOUT\\nHALT'));
          test('stops at HALT', () => assertEqual(decode([0, 107]).split('\\n').length, 1));
          test('size', () => assertEqual(expand('LOAD a\\nADD b\\nOUT\\nHALT\\na DAT 2\\nb DAT 3'), 6));
          test('runs', () => assertEqual(CF.run('LOAD a\\nADD b\\nOUT\\nHALT\\na DAT 2\\nb DAT 3').outputs[0], 5));
        `,
        hint: 'CF.disassemble(107) gives "LOAD 07". Break out of the loop after you push the HALT.'
      }
    ],
    quiz: [
      { q: 'What is the only language a CPU can run directly?', options: ['Python', 'Assembly', 'Machine code for its instruction set', 'C'], answer: 2, explain: 'Assembly must still be assembled.' },
      { q: 'A compiler…', options: ['Runs code line by line every time', 'Translates a whole program ahead of time', 'Only checks spelling', 'Is part of the CPU'], answer: 1, explain: 'You then run the output.' },
      { q: 'Java source code is usually compiled to…', options: ['Bytecode for the Java Virtual Machine', 'JavaScript', 'Assembly text', 'Nothing; it is interpreted'], answer: 0, explain: 'The JVM then runs and JIT-compiles it.' },
      { q: 'TypeScript is turned into JavaScript by a…', options: ['Linker', 'Transpiler', 'Assembler', 'Loader'], answer: 1, explain: 'A compiler from one high-level language to another.' },
      { q: 'Why can an .exe file not run on a Mac?', options: ['It is compiled for Windows and often for x86', 'Macs block downloads', 'It is too big', 'Macs only run Python'], answer: 0, explain: 'Compiled output targets one OS and CPU.' },
      { q: 'Which is usually true of interpreted code compared to compiled code?', options: ['It runs faster', 'It starts without a build step but usually runs slower', 'It cannot have errors', 'It uses no memory'], answer: 1, explain: 'The translation happens while it runs.' }
    ],
    project: {
      id: 'lvl-project',
      kind: 'decision',
      title: 'Pick the right kind of language',
      instructions: `<p>For each job, say whether you would pick a language that is usually compiled ahead of time, a bytecode/JIT language, or an interpreted scripting language, and why: (a) a game engine that must draw 120 frames a second; (b) a ten-line script that renames photos once; (c) a large company back-end that runs on many servers for years; (d) the firmware of a washing machine.</p>`,
      prompts: [
        { label: '(a) and (b): your choice and reason', rows: 3 },
        { label: '(c) and (d): your choice and reason', rows: 3 },
        { label: 'What do you give up in each case?', rows: 2 }
      ],
      checklist: [
        '(a) compiled to machine code (C++, Rust): maximum speed and control',
        '(b) interpreted script (Python, shell): fastest to write, speed irrelevant',
        '(c) bytecode + JIT (Java, C#, Go is also common): fast, portable, safe, good tools',
        '(d) compiled (C, Rust) for a tiny chip with little memory and no OS',
        'Trade-offs: build time and complexity versus speed and portability'
      ],
      model: `<p><b>(a)</b> A language compiled ahead of time to machine code, such as C++ or Rust: every frame has about 8 ms, so speed and control over memory matter most. <b>(b)</b> An interpreted script in Python or the shell: writing it takes two minutes and running it once takes a second, so speed is irrelevant and convenience wins.</p>
        <p><b>(c)</b> A bytecode language with a JIT such as Java or C# (or Go, compiled ahead of time): fast enough, memory-safe, portable between servers, with mature tools for large teams. <b>(d)</b> C or Rust compiled for the washing machine\'s small microcontroller, which has kilobytes of memory and often no operating system, so there is no room for an interpreter.</p>
        <p><b>Trade-offs</b>: compiled code costs build time and is tied to one platform; interpreted code is slower and errors may appear only at run time; JIT runtimes use more memory and take a moment to warm up.</p>`,
      hint: 'Think about speed needed, time to write, and how much memory the device has.'
    }
  });
})();
