(function () {
  window.LESSONS.push({
    id: 'layers-of-abstraction',
    title: 'Layers of Abstraction',
    summary: 'How billions of switches become a friendly app: each layer hides the details of the one below behind a simple interface. Walk the stack from electrons to apps, follow one click through every layer, see where abstractions "leak", and get a map of the rest of the course.',
    sections: [
      {
        heading: 'Why layers?',
        html: `
          <p>A modern chip has tens of billions of transistors. Nobody can think about all of them at once. Instead, computers are built in <b>layers</b>. Each layer:</p>
          <ul>
            <li>uses the layer below through a small, well-defined <b>interface</b>, and</li>
            <li>offers a simpler interface to the layer above, <b>hiding</b> the details.</li>
          </ul>
          <p>This hiding is called <b>abstraction</b>. You already use it every day: you drive a car with a wheel and two pedals without thinking about fuel injection. A programmer writes <code>save(file)</code> without thinking about the magnetic or electric state of the drive.</p>
          <p>Layers also let people specialise. Chip designers, operating-system developers and app developers can each work on their own layer, and as long as the interfaces stay the same, each can improve their layer without breaking the others.</p>`
      },
      {
        heading: 'The stack, bottom to top',
        html: `
          <table class="tbl">
            <tr><th>Layer</th><th>What it deals in</th><th>Chapter</th></tr>
            <tr><td><b>Physics</b></td><td>Electrons, voltages, silicon</td><td>3</td></tr>
            <tr><td><b>Transistors</b></td><td>Tiny on/off switches</td><td>3</td></tr>
            <tr><td><b>Logic gates</b></td><td>AND, OR, NOT on 0s and 1s</td><td>3</td></tr>
            <tr><td><b>Circuits</b></td><td>Adders, registers, memory cells</td><td>3</td></tr>
            <tr><td><b>Microarchitecture</b></td><td>How one CPU is built: pipelines, caches, cores</td><td>4</td></tr>
            <tr><td><b>Instruction set (ISA)</b></td><td>The machine instructions a CPU promises to run (x86, ARM)</td><td>4, 12</td></tr>
            <tr><td><b>Operating system</b></td><td>Processes, files, memory, devices</td><td>10, 11</td></tr>
            <tr><td><b>Languages and runtimes</b></td><td>Python, JavaScript, compilers, interpreters</td><td>12</td></tr>
            <tr><td><b>Applications</b></td><td>Browsers, games, editors</td><td>14</td></tr>
            <tr><td><b>You</b></td><td>Clicks, taps, typing</td><td></td></tr>
          </table>
          <p>The instruction set is a particularly important boundary: it is the <b>contract between hardware and software</b>. Intel and AMD build very different chips, but both run x86 instructions, so the same Windows runs on both.</p>`
      },
      {
        heading: 'One click, every layer',
        html: `
          <p>When you click <b>Save</b> in a text editor, every layer does its part, each in its own language:</p>
          <ul>
            <li><b>You</b> see a button.</li>
            <li>The <b>app</b> runs its save function: turn the text into bytes and write them to "notes.txt".</li>
            <li>The <b>language runtime</b> turns that into a request to the operating system (a <i>system call</i>, Chapter 10).</li>
            <li>The <b>operating system</b> finds free space on the drive, updates the file system's records, and asks the storage driver to write some blocks.</li>
            <li>The <b>CPU</b> runs millions of machine instructions to do all of that: loads, stores, adds, jumps.</li>
            <li>Inside the CPU, <b>circuits</b> such as adders and registers carry out each instruction, built from <b>logic gates</b>, built from <b>transistors</b> switching on and off.</li>
          </ul>
          <p>Nobody wrote code for all of these layers at once. Each layer simply trusted the one below. Use the 3D stack to step through it.</p>`
      },
      {
        heading: 'Leaky abstractions',
        html: `
          <p>Layers hide details, but not perfectly. Sometimes what happens underneath shows through. Programmers call this a <b>leaky abstraction</b>. Some you will meet in this course:</p>
          <ul>
            <li><b>Speed:</b> two programs that do the same thing can differ 10 times in speed because one uses the CPU's cache well and the other does not (Chapter 4).</li>
            <li><b>Numbers:</b> in most languages, <code>0.1 + 0.2</code> is not exactly <code>0.3</code>, because of how decimals are stored in binary (Chapter 2).</li>
            <li><b>Files:</b> your app says "saved", but the OS may hold the data in memory for a moment before it reaches the drive. Pull the power at the wrong moment and it can be lost (Chapter 7).</li>
            <li><b>Memory:</b> an app can use more memory than the computer has, until it suddenly becomes very slow as the OS swaps to disk (Chapter 6).</li>
          </ul>
          <p>Knowing roughly what happens one or two layers down is what lets you understand and fix problems like these. That is the main reason to learn computer fundamentals.</p>`,
        examples: [
          {
            code: `// A leak from the number layer
console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);
// and from the text layer: one "character" can be several bytes
console.log('é'.length, CF.utf8('é').length, '😀'.length, CF.utf8('😀').length);`
          }
        ]
      },
      {
        heading: 'A map of this course',
        html: `
          <p>The course climbs the stack from the bottom, then looks across at the systems that tie everything together:</p>
          <ul>
            <li><b>Data and hardware (Chapters 2 to 9):</b> binary, logic, the CPU, GPUs and other processors, memory, storage, the motherboard and ports, input and output devices.</li>
            <li><b>Software that runs the machine (Chapters 10 to 13):</b> operating systems, a tour of Windows, macOS, Linux, Android and iOS, compilers and interpreters, virtual machines and containers.</li>
            <li><b>Using it all (Chapters 14 to 17):</b> how browsers work and save your progress, the internet in brief, security basics, and performance and troubleshooting.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Thinking abstraction means "magic": every layer is real and can be understood, it is just hidden for convenience.',
      'Assuming a higher layer can ignore the lower ones completely: performance, numbers and files all leak.',
      'Mixing up the instruction set (the contract) with the microarchitecture (one particular way to build it).',
      'Trying to learn every layer in full detail: aim to understand one or two layers below where you work.'
    ],
    recap: [
      'Abstraction hides detail behind a simple interface; each layer uses the one below and serves the one above.',
      'The stack runs from physics and transistors, through gates, circuits, the CPU and its instruction set, up to the OS, languages and apps.',
      'The instruction set is the contract between hardware and software.',
      'One click travels through every layer, each speaking its own language.',
      'Abstractions leak (speed, numbers, files, memory); knowing a layer or two down helps you fix real problems.'
    ],
    exercises: [
      {
        id: 'lay-order',
        kind: 'scenario',
        type: 'order',
        title: 'Build the stack',
        instructions: '<p>Order the layers from the <b>bottom</b> (closest to physics) to the <b>top</b> (closest to the user).</p>',
        items: ['Transistors', 'Logic gates', 'Circuits such as adders', 'Instruction set', 'Operating system', 'Applications'],
        hint: 'Switches, then logic, then building blocks, then the hardware/software contract, then software.'
      },
      {
        id: 'lay-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which layer is talking?',
        instructions: '<p>Sort each statement by the layer that would say it.</p>',
        buckets: ['Application', 'Operating system', 'CPU / instruction set', 'Logic gates'],
        items: [
          { text: '"Write the document to notes.txt"', bucket: 'Application', why: 'Apps think in documents and file names.' },
          { text: '"Give this process 4 KB more memory"', bucket: 'Operating system', why: 'The OS manages processes and memory.' },
          { text: '"ADD the value in register 2 to register 3"', bucket: 'CPU / instruction set', why: 'A machine instruction.' },
          { text: '"Output 1 only if both inputs are 1"', bucket: 'Logic gates', why: 'That is an AND gate.' },
          { text: '"Show a dialog asking where to save"', bucket: 'Application', why: 'User interface is the app\'s job.' },
          { text: '"Find free blocks on the drive for this file"', bucket: 'Operating system', why: 'The file system is part of the OS.' },
          { text: '"Jump to address 4000 if the result was zero"', bucket: 'CPU / instruction set', why: 'A conditional jump instruction.' },
          { text: '"Flip the output from 0 to 1"', bucket: 'Logic gates', why: 'A NOT gate.' }
        ],
        hint: 'Documents and dialogs, then processes and files, then instructions, then single bits.'
      },
      {
        id: 'lay-leak',
        kind: 'scenario',
        type: 'choice',
        title: 'Spot the leak',
        instructions: '<p>A shopping app adds prices of 0.10 and 0.20 and shows a total of 0.30000000000000004. Which layer is leaking through?</p>',
        options: [
          { text: 'The screen hardware', why: 'The screen showed exactly what it was given.' },
          { text: 'How numbers are stored in binary', why: 'Yes. 0.1 has no exact binary form, so a tiny error appears (Chapter 2 explains this).' },
          { text: 'The network', why: 'No network was involved in the sum.' },
          { text: 'The keyboard driver', why: 'The prices were not typed.' }
        ],
        answer: 1,
        hint: 'Try 0.1 + 0.2 in the example above.'
      }
    ],
    quiz: [
      { q: 'What is abstraction?', options: ['Making things slower', 'Hiding details behind a simpler interface', 'Removing a layer', 'A kind of transistor'], answer: 1, explain: 'Each layer hides the one below.' },
      { q: 'Which layer is the contract between hardware and software?', options: ['The instruction set (ISA)', 'The application', 'Logic gates', 'The file system'], answer: 0, explain: 'Different chips running the same ISA can run the same software.' },
      { q: 'Logic gates are built from…', options: ['Apps', 'Transistors', 'Files', 'Operating systems'], answer: 1, explain: 'Chapter 3 shows how.' },
      { q: 'Why can the same Windows run on Intel and AMD processors?', options: ['They are the same chip', 'Both implement the x86 instruction set', 'Windows emulates every chip', 'They share a factory'], answer: 1, explain: 'Same contract, different designs.' },
      { q: 'A "leaky abstraction" is…', options: ['A memory leak', 'When details from a lower layer show through and matter', 'A broken cable', 'A security hole'], answer: 1, explain: 'For example 0.1 + 0.2 or cache effects on speed.' },
      { q: 'When you click Save, which layer finds free space on the drive?', options: ['The app', 'The operating system', 'A logic gate', 'The keyboard'], answer: 1, explain: 'The file system is part of the OS.' }
    ],
    project: {
      id: 'lay-project',
      kind: 'decision',
      title: 'Explain a keypress, layer by layer',
      instructions: '<p>A friend asks: "What actually happens when I press a key and a letter appears?" Write an explanation that walks through at least five layers, from your finger to the pixels. Use the lesson on input, process, store and output, and this lesson\'s stack.</p>',
      prompts: [
        { label: 'Hardware and firmware: the keyboard and the signal it sends', rows: 3 },
        { label: 'Operating system: interrupts, drivers and which app gets the key', rows: 3 },
        { label: 'Application: what the app does with the letter, and where it is kept', rows: 3 },
        { label: 'Output: how the letter reaches the screen', rows: 2 },
        { label: 'Below it all: what the CPU and its circuits are doing', rows: 2 }
      ],
      checklist: [
        'Mentions the keyboard\'s own chip (firmware) detecting the key and sending a code.',
        'Mentions an interrupt and the OS keyboard driver.',
        'Says the OS delivers the key to the app that has focus.',
        'Says the letter is added to the document in RAM, not saved to storage yet.',
        'Mentions the GPU drawing pixels and the screen showing them.',
        'Connects it to the CPU running machine instructions, carried out by circuits built from gates and transistors.'
      ],
      model: `<ol>
        <li><b>Keyboard:</b> a small chip inside the keyboard scans the key grid, notices the K key closed, and sends a scan code over USB or Bluetooth.</li>
        <li><b>Operating system:</b> the arrival raises an interrupt; the CPU pauses what it was doing and runs the OS's keyboard driver, which turns the scan code into the letter "k" using your keyboard layout, then hands it to the app in the window that has focus.</li>
        <li><b>Application:</b> the editor inserts "k" into its copy of the document in RAM and marks the line as needing to be redrawn. Nothing is written to the SSD until you save.</li>
        <li><b>Output:</b> the app asks the system to redraw; the GPU turns the glyph for "k" from the font into pixels in a frame buffer, and the screen shows the new frame on its next refresh.</li>
        <li><b>Underneath:</b> every one of those steps is millions of machine instructions (loads, compares, jumps), each carried out by circuits such as adders and registers, built from logic gates, built from transistors switching on and off.</li>
      </ol>`,
      hint: 'Go bottom-up: keyboard chip, interrupt, driver, app, RAM, GPU, screen; then mention the CPU underneath it all.'
    }
  });
})();
