(function () {
  window.LESSONS.push({
    id: 'instruction-sets',
    title: 'Instruction Sets: x86, ARM, Apple Silicon and RISC-V',
    summary: 'The instruction set architecture (ISA) as the contract between software and hardware, CISC versus RISC, x86-64 in Windows PCs and servers, ARM in phones, Apple Silicon and new Windows laptops, the open RISC-V standard, how instructions are encoded as bits, 32-bit versus 64-bit, and how software runs across different ISAs with recompiling, universal apps and emulators such as Rosetta 2.',
    sections: [
      {
        heading: 'What an instruction set is',
        html: `
          <p>An <b>instruction set architecture</b> (ISA) is the list of instructions a processor understands, how each is written in bits, which registers exist, and how memory is addressed. It is the <b>contract</b> between software and hardware that you met in the layers-of-abstraction lesson.</p>
          <p>Anything that follows the same ISA can run the same machine code. Intel and AMD design completely different chips, but both implement <b>x86-64</b>, so the same Windows and the same apps run on both. A program compiled for one ISA cannot run directly on another: the bits mean different things.</p>`
      },
      {
        heading: 'CISC and RISC',
        html: `
          <p>Two design philosophies:</p>
          <table class="tbl">
            <tr><th></th><th><b>CISC</b> (complex instruction set)</th><th><b>RISC</b> (reduced instruction set)</th></tr>
            <tr><td>Idea</td><td>Powerful instructions that do a lot each</td><td>Simple instructions, each doing one small thing</td></tr>
            <tr><td>Length</td><td>Variable (x86: 1 to 15 bytes)</td><td>Usually fixed (ARM64 and RISC-V: 4 bytes)</td></tr>
            <tr><td>Memory</td><td>Arithmetic can work directly on memory</td><td>Only load and store touch memory ("load/store architecture")</td></tr>
            <tr><td>Example</td><td>x86, x86-64</td><td>ARM, RISC-V, older MIPS and PowerPC</td></tr>
          </table>
          <p>Fixed-length, simple instructions are easier to decode many at once, which helps pipelining and saves power. Today the line is blurry: modern x86 chips translate their complex instructions into simple internal <b>micro-operations</b> and run those on a RISC-like core. The visible difference is mostly in decoding cost and power.</p>`
      },
      {
        heading: 'x86 and x86-64',
        html: `
          <p><b>x86</b> began with Intel's 8086 in 1978 and is still backward compatible with it. In 2003 AMD extended it to 64 bits as <b>x86-64</b> (also called AMD64 or x64), which Intel adopted. It powers almost all Windows desktops and laptops, most game consoles of the last decade, Intel Macs (before 2020) and most servers in data centres.</p>
          <p>Its biggest strength is the enormous library of existing software. Its cost is complexity: decoding variable-length instructions takes extra transistors and power.</p>`
      },
      {
        heading: 'ARM everywhere',
        html: `
          <p><b>ARM</b> is a RISC architecture from a British company that designs the ISA (and core designs) and <b>licenses</b> them; other companies build the chips. Its low power made it the standard for phones and tablets: practically every Android phone and iPhone runs on ARM.</p>
          <ul>
            <li><b>Apple Silicon</b> (M1 in 2020, and later M-series chips): Apple's own ARM designs for Macs, as systems on a chip with CPU, GPU, NPU and unified memory. They brought phone-like battery life to laptops with desktop-class speed.</li>
            <li><b>Windows on ARM</b>: laptops with Qualcomm Snapdragon chips run an ARM version of Windows.</li>
            <li><b>Servers</b>: Amazon's Graviton and other ARM server chips power a growing share of the cloud, mainly for performance per watt.</li>
            <li>Small <b>microcontrollers</b> in watches, earbuds, cars and appliances are very often ARM Cortex-M cores.</li>
          </ul>`
      },
      {
        heading: 'RISC-V and encoding instructions',
        html: `
          <p><b>RISC-V</b> (pronounced "risk five") is a newer RISC ISA from the University of California, Berkeley (2010). Unlike x86 and ARM it is an <b>open standard</b>: anyone may build a RISC-V chip without paying licence fees. It is already common in microcontrollers and storage controllers, and growing in other areas.</p>
          <p>Its clean design makes it a good example of how an instruction becomes bits. The instruction <code>add x5, x6, x7</code> (x5 = x6 + x7) is one 32-bit word split into fields:</p>
          <pre class="code-block">funct7  | rs2   | rs1   | funct3 | rd    | opcode
0000000 | 00111 | 00110 | 000    | 00101 | 0110011     = 0x007302B3</pre>
          <p>The opcode says "register arithmetic", funct3 and funct7 pick ADD (SUB differs only in funct7), and the three 5-bit fields name the registers. The control unit decodes these fields with simple wiring: exactly the kind of bit work from Chapters 2 and 3.</p>
          <p><b>32-bit versus 64-bit</b>: a 32-bit ISA has 32-bit registers and addresses, so it can address at most 4 GB of memory directly. A 64-bit ISA (x86-64, ARM64, RV64) removes that limit. Almost every computer and phone today is 64-bit, and Apple and Google have dropped 32-bit apps.</p>`,
        examples: [
          {
            code: `function encodeR(funct7, rs2, rs1, funct3, rd, opcode) {
  return ((funct7 << 25) | (rs2 << 20) | (rs1 << 15) | (funct3 << 12) | (rd << 7) | opcode) >>> 0;
}
const hex = (n) => '0x' + n.toString(16).toUpperCase().padStart(8, '0');

console.log('add x5, x6, x7 =', hex(encodeR(0, 7, 6, 0, 5, 0b0110011)));
console.log('sub x5, x6, x7 =', hex(encodeR(0b0100000, 7, 6, 0, 5, 0b0110011)));`
          }
        ]
      },
      {
        heading: 'Running software on a different ISA',
        html: `
          <p>When a platform changes ISA, existing apps need a way across:</p>
          <ul>
            <li><b>Recompile</b>: build the program again for the new ISA. Best speed; needs the source code. Languages that run on a virtual machine (JavaScript, Java, Python, C#) mostly just work, because only their runtime needs recompiling (Chapter 12).</li>
            <li><b>Universal binaries</b>: one app file containing machine code for both ISAs. macOS picks the right one.</li>
            <li><b>Translation and emulation</b>: <b>Rosetta 2</b> on Apple Silicon Macs translates x86-64 apps to ARM, mostly ahead of time, at a modest speed cost. Windows on ARM has its own x86 emulator (called Prism in recent versions). Some things still fail, such as low-level drivers and some anti-cheat software.</li>
          </ul>
          <p>When you download software you often see this choice: "Apple Silicon or Intel", "x64 or ARM64". Picking the native one gives the best speed and battery life.</p>`
      }
    ],
    mistakes: [
      'Thinking an app compiled for x86 runs natively on ARM: the machine code differs; it needs recompiling or translation.',
      'Thinking RISC means less powerful: simple instructions can be run faster and more of them at once.',
      'Confusing ARM the ISA with a specific chip: Apple, Qualcomm, Samsung and others build their own ARM chips.',
      'Thinking 64-bit just means "faster": its main gift is a much larger address space (beyond 4 GB).'
    ],
    recap: [
      'An ISA is the contract between software and hardware: instructions, encoding, registers and addressing.',
      'CISC (x86) has complex variable-length instructions; RISC (ARM, RISC-V) has simple fixed-length ones.',
      'x86-64 dominates Windows PCs and servers; ARM dominates phones and powers Apple Silicon and Windows on ARM.',
      'RISC-V is an open, licence-free ISA; instructions are bit fields such as opcode, rd, rs1 and rs2.',
      'Software crosses ISAs by recompiling, universal binaries, or translation such as Rosetta 2.'
    ],
    exercises: [
      {
        id: 'isa-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which ISA is inside?',
        instructions: '<p>Which instruction set does each device most likely use?</p>',
        buckets: ['x86-64', 'ARM'],
        items: [
          { text: 'An Android phone', bucket: 'ARM', why: 'Practically all phones are ARM.' },
          { text: 'A typical Windows gaming desktop', bucket: 'x86-64', why: 'Intel or AMD.' },
          { text: 'A MacBook Air from 2024', bucket: 'ARM', why: 'Apple Silicon.' },
          { text: 'A MacBook Pro from 2018', bucket: 'x86-64', why: 'Macs used Intel x86-64 chips until Apple Silicon arrived in late 2020.' },
          { text: 'An iPad', bucket: 'ARM', why: 'Apple A- and M-series chips.' },
          { text: 'A PlayStation 5', bucket: 'x86-64', why: 'It uses an AMD x86-64 processor.' }
        ],
        hint: 'Phones and Apple Silicon are ARM; most Windows PCs and recent consoles are x86-64.'
      },
      {
        id: 'isa-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'An old app on a new Mac',
        instructions: '<p>A designer installs an old app, built only for Intel Macs, on a new Apple Silicon MacBook. What happens?</p>',
        options: [
          { text: 'It cannot run at all', why: 'Most such apps do run, thanks to translation.' },
          { text: 'Rosetta 2 translates it to ARM, and it runs, a little slower than a native version', why: 'Yes. A native Apple Silicon build would be faster and use less battery.' },
          { text: 'It runs exactly as fast as on an Intel Mac, because the instruction sets are the same', why: 'They are different ISAs.' },
          { text: 'macOS recompiles it from the source code', why: 'macOS does not have the app\'s source code.' }
        ],
        answer: 1,
        hint: 'Different ISA, so something has to translate.'
      },
      {
        id: 'isa-code',
        title: 'Decode a RISC-V instruction',
        instructions: `<p>Write <code>decodeR(word)</code> for a 32-bit RISC-V register instruction. Return <code>{ opcode, rd, funct3, rs1, rs2, funct7, name }</code>, where name is <code>'add'</code> if funct3 = 0 and funct7 = 0, <code>'sub'</code> if funct3 = 0 and funct7 = 32, otherwise <code>'?'</code>. Field positions: opcode bits 0 to 6, rd 7 to 11, funct3 12 to 14, rs1 15 to 19, rs2 20 to 24, funct7 25 to 31.</p>`,
        starter: `function decodeR(word) {
}

console.log(decodeR(0x007302B3));`,
        solution: `function decodeR(word) {
  const f = (shift, bits) => (word >>> shift) & ((1 << bits) - 1);
  const r = { opcode: f(0, 7), rd: f(7, 5), funct3: f(12, 3), rs1: f(15, 5), rs2: f(20, 5), funct7: f(25, 7) };
  r.name = r.funct3 === 0 && r.funct7 === 0 ? 'add' : r.funct3 === 0 && r.funct7 === 32 ? 'sub' : '?';
  return r;
}

console.log(decodeR(0x007302B3));`,
        tests: `
          test('add x5, x6, x7', () => { const r = decodeR(0x007302B3); assertEqual(r.name, 'add'); assertEqual(r.rd, 5); assertEqual(r.rs1, 6); assertEqual(r.rs2, 7); assertEqual(r.opcode, 0x33); });
          test('sub x5, x6, x7', () => { const r = decodeR(0x407302B3); assertEqual(r.name, 'sub'); assertEqual(r.funct7, 32); });
          test('add x1, x2, x3', () => { const r = decodeR(0x003100B3); assertEqual([r.rd, r.rs1, r.rs2].join(), '1,2,3'); });
          test('other funct3', () => assertEqual(decodeR(0x0073F2B3).name, '?'));
        `,
        hint: 'Shift right by the field\'s starting bit with >>>, then AND with a mask of 1s, such as 0b11111 for 5 bits.'
      }
    ],
    quiz: [
      { q: 'An instruction set architecture is…', options: ['The physical layout of a chip', 'The contract of instructions, encodings and registers software can use', 'An operating system', 'A cooling design'], answer: 1, explain: 'Different chips can implement the same ISA.' },
      { q: 'Which is a RISC instruction set?', options: ['x86-64', 'ARM64', 'Both', 'Neither'], answer: 1, explain: 'x86 is CISC.' },
      { q: 'Who extended x86 to 64 bits?', options: ['Apple', 'AMD', 'ARM', 'Microsoft'], answer: 1, explain: 'AMD64, adopted by Intel.' },
      { q: 'What makes RISC-V different from ARM and x86?', options: ['It is an open standard with no licence fees', 'It is 8-bit only', 'It is only used in supercomputers', 'It has no registers'], answer: 0, explain: 'Anyone may build it.' },
      { q: 'What does Rosetta 2 do?', options: ['Translates x86-64 apps so they run on Apple Silicon', 'Speeds up the GPU', 'Translates languages in apps', 'Converts Windows apps to macOS'], answer: 0, explain: 'Translation between ISAs.' },
      { q: 'A 32-bit ISA can directly address at most about…', options: ['4 GB', '64 KB', '16 TB', 'Unlimited'], answer: 0, explain: '2^32 bytes.' }
    ],
    project: {
      id: 'isa-project',
      kind: 'decision',
      title: 'Choose a platform for a small studio',
      instructions: `<p>A small design and software studio is replacing 10 computers. Their work: Adobe apps, video calls, some web development with Docker, and one person who tests a Windows-only accounting program and plays PC games after work. They care about battery life for people who travel. Recommend x86-64, ARM (Apple Silicon or Windows on ARM), or a mix, and explain the instruction-set trade-offs.</p>`,
      prompts: [
        { label: 'Your recommendation, and for whom', rows: 3 },
        { label: 'What runs natively, what runs translated, and what might not run', rows: 3 },
        { label: 'Docker and development: what to watch out for', rows: 2 },
        { label: 'Battery life and performance per watt', rows: 2 }
      ],
      checklist: [
        'Gives a clear recommendation, possibly a mix (for example ARM laptops for most, an x86-64 Windows PC for the gaming and Windows-only tester).',
        'Notes that major apps (Adobe, browsers, video calls) have native ARM builds, while some older or niche Windows apps, drivers and anti-cheat games may need emulation or fail.',
        'Mentions that Docker images must be built for the right ISA (arm64 vs amd64), or run slower under emulation; multi-architecture images solve this.',
        'Connects ARM / RISC designs with better performance per watt and battery life, and x86-64 with the widest software compatibility.'
      ],
      model: `<p><b>Recommendation:</b> ARM laptops (for example Apple Silicon MacBooks) for the designers and developers who travel, plus one x86-64 Windows desktop for the person who needs the Windows-only accounting program and games.</p>
        <p><b>Native or translated:</b> Adobe apps, browsers and video-call apps all have native ARM builds. Older Intel-only Mac apps run through Rosetta 2. On Windows on ARM, most apps run natively or through emulation, but kernel drivers, some printer and VPN software, and many anti-cheat games do not, which is why the gamer and the Windows-only tester get x86-64.</p>
        <p><b>Docker:</b> containers carry machine code too. On ARM machines, use arm64 or multi-architecture images; an amd64-only image will run under emulation, slowly, or not at all. Build images for both if the servers are x86-64.</p>
        <p><b>Battery:</b> ARM chips are designed for performance per watt; a modern ARM laptop often lasts a full working day or more, and stays cool and quiet, which matters for the travellers. x86-64 offers the widest compatibility and is the safe choice where specific Windows software is required.</p>`,
      hint: 'Sort the people by what they run, then check which ISA runs that software natively.'
    }
  });
})();
