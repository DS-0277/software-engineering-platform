(function () {
  window.LESSONS.push({
    id: 'soc-fpga-asic',
    title: 'Systems on a Chip, FPGAs and ASICs',
    summary: 'How a whole computer fits on one chip: what is inside a phone or Apple Silicon system on a chip (CPU clusters, GPU, NPU, image signal processor, media engine, secure enclave, modem), why integration saves power, the trade-offs, and the spectrum of flexibility from CPUs to FPGAs and custom ASICs.',
    sections: [
      {
        heading: 'A computer on one chip',
        html: `
          <p>A desktop PC spreads its parts across a motherboard: CPU, graphics card, RAM, chipset, network card. A phone has no room for that, and every millimetre of wire costs power. So phones put almost everything onto one piece of silicon: a <b>system on a chip</b> (SoC).</p>
          <p>Every smartphone uses one (Apple A-series, Qualcomm Snapdragon, Google Tensor, Samsung Exynos, MediaTek Dimensity), and so do Apple Silicon Macs (M-series), many Windows laptops, tablets, game consoles, smart TVs and the Raspberry Pi.</p>`
      },
      {
        heading: 'What is inside an SoC',
        html: `
          <table class="tbl">
            <tr><th>Block</th><th>Job</th></tr>
            <tr><td><b>CPU clusters</b></td><td>Performance and efficiency cores (lesson on cores, Chapter 4).</td></tr>
            <tr><td><b>GPU</b></td><td>Graphics and parallel compute.</td></tr>
            <tr><td><b>NPU</b></td><td>AI features.</td></tr>
            <tr><td><b>ISP</b> (image signal processor)</td><td>Turns the camera sensor's raw data into a photo: colour, noise reduction, HDR, in real time.</td></tr>
            <tr><td><b>Media engine</b></td><td>Hardware video encode and decode.</td></tr>
            <tr><td><b>DSP</b> (digital signal processor)</td><td>Audio, sensors and "Hey Siri" / "OK Google" listening at tiny power.</td></tr>
            <tr><td><b>Secure enclave</b></td><td>A small, isolated processor that keeps fingerprints, face data and encryption keys safe, even from the main OS (Chapter 16).</td></tr>
            <tr><td><b>Memory controller</b> and caches</td><td>Shared by everything; often with unified memory in the same package.</td></tr>
            <tr><td><b>Modem</b> (phones), Wi-Fi and Bluetooth</td><td>Radio connections, sometimes on a separate chip.</td></tr>
          </table>
          <p>Each block is a specialist that does its own job with far less energy than the CPU would need. Handing work to the right specialist is the main reason phones last all day.</p>`
      },
      {
        heading: 'Why integrate, and the trade-offs',
        html: `
          <ul>
            <li><b>Power</b>: signals travel millimetres instead of centimetres, and blocks can be switched off when idle.</li>
            <li><b>Speed</b>: the CPU, GPU and NPU share memory with no copying (unified memory).</li>
            <li><b>Size and cost</b>: one package instead of many, essential for phones and thin laptops.</li>
          </ul>
          <p>The trade-offs: you cannot upgrade one part (no new graphics card or more RAM later), a defect anywhere means the whole chip is scrap (which is one reason for chiplets), and the biggest SoCs are limited by how much heat one package can shed. A desktop with a separate 400 W graphics card can still out-run any SoC at the very top end.</p>`
      },
      {
        heading: 'FPGAs: hardware you can rewire',
        html: `
          <p>An <b>FPGA</b> (field-programmable gate array) is a chip full of small logic blocks, memory and wires whose connections are set by a configuration file. Load a new file and the chip becomes a different circuit. You describe the circuit in a <b>hardware description language</b> such as Verilog or VHDL, much like the gates of Chapter 3.</p>
          <p>FPGAs are used where custom hardware is needed but not in huge quantities: prototyping new chips before manufacturing them, telecoms and network equipment, high-frequency trading, medical imaging, retro-gaming hardware that recreates old consoles circuit by circuit, and some data-centre acceleration. They are slower and costlier per unit than a custom chip, but far faster than software for the right job, and can be changed after shipping.</p>`
      },
      {
        heading: 'ASICs and the flexibility spectrum',
        html: `
          <p>An <b>ASIC</b> (application-specific integrated circuit) is a chip designed for exactly one job, fixed forever. Examples: Bitcoin mining chips, the video engine in your phone, Google's TPU, the controller in an SSD. Designing one costs millions, but each chip is then cheap, fast and power-efficient.</p>
          <p>All the processors in this chapter sit on one spectrum:</p>
          <pre class="code-block">most flexible                                         most efficient
CPU  →  GPU  →  DSP  →  NPU / TPU  →  FPGA*  →  ASIC (fixed-function)
any program    parallel maths    AI only       rewireable      one job
* an FPGA is reconfigurable hardware, so it sits apart: flexible, but by rewiring rather than by software.</pre>
          <p>The further right, the more work per watt, and the less you can change. Modern chips mix all of them, so each job runs on the most efficient block that can do it.</p>`
      }
    ],
    mistakes: [
      'Thinking an SoC is just a CPU: it is a whole computer of specialist blocks.',
      'Expecting to upgrade an SoC\'s RAM or GPU separately: they are part of the chip package.',
      'Thinking an FPGA runs a program like a CPU: it becomes a circuit.',
      'Thinking ASICs are always better: they cannot change, and only pay off in large numbers.'
    ],
    recap: [
      'An SoC puts CPU, GPU, NPU, ISP, media engine, DSP, secure enclave, memory controller and often radios on one chip.',
      'Integration saves power, space and copying, at the cost of upgradability and peak heat budget.',
      'FPGAs are reconfigurable circuits, described in Verilog or VHDL.',
      'ASICs are fixed, single-purpose chips: the most efficient, the least flexible.',
      'Flexibility to efficiency: CPU → GPU → DSP → NPU/TPU → ASIC, with FPGAs as rewireable hardware.'
    ],
    exercises: [
      {
        id: 'soc-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which block does the work?',
        instructions: '<p>Inside a phone\'s SoC, which block handles each job?</p>',
        buckets: ['ISP', 'Secure enclave', 'Media engine', 'DSP'],
        items: [
          { text: 'Turning raw camera sensor data into an HDR photo', bucket: 'ISP', why: 'Image signal processing.' },
          { text: 'Checking your fingerprint without exposing it to apps', bucket: 'Secure enclave', why: 'Isolated, keeps biometric data safe.' },
          { text: 'Playing a 4K video for hours', bucket: 'Media engine', why: 'Hardware decode.' },
          { text: 'Listening for the wake word while the screen is off', bucket: 'DSP', why: 'Always-on, tiny power.' },
          { text: 'Storing the key that encrypts the phone', bucket: 'Secure enclave', why: 'Keys never leave it.' },
          { text: 'Recording a screen-capture video', bucket: 'Media engine', why: 'Hardware encode.' }
        ],
        hint: 'Camera, secrets, video, sound.'
      },
      {
        id: 'soc-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'FPGA, ASIC or CPU?',
        instructions: '<p>A start-up is designing a new network-processing chip. They want to test the design on real hardware, and change it every week, before paying millions to manufacture it. What should they use?</p>',
        options: [
          { text: 'An ASIC', why: 'An ASIC is fixed once made, and costs millions per design.' },
          { text: 'An FPGA', why: 'Yes. Prototyping hardware that can be rewired is exactly what FPGAs are for.' },
          { text: 'A faster CPU', why: 'Software on a CPU will not behave like, or be as fast as, the real circuit.' },
          { text: 'An NPU', why: 'NPUs only run neural networks.' }
        ],
        answer: 1,
        hint: 'Real hardware that can change.'
      },
      {
        id: 'soc-code',
        title: 'Pick the most efficient block',
        instructions: `<p>Write <code>assign(task, blocks)</code>. <code>task</code> is <code>{ kind, work }</code> and each block is <code>{ name, kinds, opsPerJoule }</code>; a block can do a task if its <code>kinds</code> array includes the task's kind, or includes <code>'any'</code>. Return <code>{ name, joules }</code> for the capable block with the highest opsPerJoule, where joules = work ÷ opsPerJoule. Return <code>null</code> if none can.</p>`,
        starter: `const blocks = [
  { name: 'CPU', kinds: ['any'], opsPerJoule: 1e9 },
  { name: 'GPU', kinds: ['graphics', 'ai', 'parallel'], opsPerJoule: 2e10 },
  { name: 'NPU', kinds: ['ai'], opsPerJoule: 2e11 },
  { name: 'Media engine', kinds: ['video'], opsPerJoule: 5e11 }
];

function assign(task, blocks) {
}

console.log(assign({ kind: 'ai', work: 1e12 }, blocks), assign({ kind: 'spreadsheet', work: 1e9 }, blocks));`,
        solution: `const blocks = [
  { name: 'CPU', kinds: ['any'], opsPerJoule: 1e9 },
  { name: 'GPU', kinds: ['graphics', 'ai', 'parallel'], opsPerJoule: 2e10 },
  { name: 'NPU', kinds: ['ai'], opsPerJoule: 2e11 },
  { name: 'Media engine', kinds: ['video'], opsPerJoule: 5e11 }
];

function assign(task, blocks) {
  const able = blocks.filter((b) => b.kinds.includes(task.kind) || b.kinds.includes('any'));
  if (!able.length) return null;
  const best = able.reduce((a, b) => (b.opsPerJoule > a.opsPerJoule ? b : a));
  return { name: best.name, joules: task.work / best.opsPerJoule };
}

console.log(assign({ kind: 'ai', work: 1e12 }, blocks), assign({ kind: 'spreadsheet', work: 1e9 }, blocks));`,
        tests: `
          test('AI goes to the NPU', () => { const r = assign({ kind: 'ai', work: 1e12 }, blocks); assertEqual(r.name, 'NPU'); assertEqual(r.joules, 5); });
          test('video goes to the media engine', () => assertEqual(assign({ kind: 'video', work: 1e12 }, blocks).name, 'Media engine'));
          test('anything else falls back to the CPU', () => assertEqual(assign({ kind: 'spreadsheet', work: 1e9 }, blocks).joules, 1));
          test('no capable block', () => assertEqual(assign({ kind: 'ai', work: 1 }, [{ name: 'ISP', kinds: ['camera'], opsPerJoule: 1e12 }]), null));
        `,
        hint: 'Filter the capable blocks, then pick the one with the largest opsPerJoule using reduce.'
      }
    ],
    quiz: [
      { q: 'A system on a chip…', options: ['Puts CPU, GPU, NPU and other blocks on one chip', 'Is a CPU with one core', 'Is a type of motherboard', 'Is an operating system'], answer: 0, explain: 'Used in every phone.' },
      { q: 'What does an ISP do?', options: ['Turns camera sensor data into photos', 'Provides internet service', 'Stores passwords', 'Charges the battery'], answer: 0, explain: 'Image signal processor.' },
      { q: 'The secure enclave…', options: ['Keeps keys and biometric data isolated, even from the main OS', 'Speeds up games', 'Is a backup drive', 'Cools the chip'], answer: 0, explain: 'Chapter 16 returns to it.' },
      { q: 'A downside of an SoC is…', options: ['Parts cannot be upgraded separately', 'It uses more power', 'It cannot run apps', 'It has no GPU'], answer: 0, explain: 'RAM and GPU are fixed.' },
      { q: 'An FPGA is…', options: ['A chip whose circuits can be reconfigured', 'A fast CPU', 'A storage format', 'A display type'], answer: 0, explain: 'Load a new configuration, get a new circuit.' },
      { q: 'Which is the most power-efficient for its one job, but cannot be changed?', options: ['ASIC', 'CPU', 'FPGA', 'GPU'], answer: 0, explain: 'Fixed-function silicon.' }
    ],
    project: {
      id: 'soc-project',
      kind: 'decision',
      title: 'Design the chip for a smart doorbell',
      instructions: `<p>You are planning the chip for a battery-powered smart doorbell. It has a camera, a microphone and speaker, Wi-Fi, and should spot people (not cats) at the door, record a short clip, and send it to the owner's phone. The battery should last months. Decide which blocks your SoC needs, which you would leave out, and why.</p>`,
      prompts: [
        { label: 'Blocks to include, and the job of each', rows: 4 },
        { label: 'Blocks to leave out or keep small, and why', rows: 2 },
        { label: 'How the chip stays at low power most of the time', rows: 3 },
        { label: 'Would you use a standard SoC, an FPGA or a custom ASIC? Why?', rows: 2 }
      ],
      checklist: [
        'Includes an ISP for the camera and a media engine to encode the clip.',
        'Includes a small NPU (or DSP) for person detection, instead of the CPU or a big GPU.',
        'Includes Wi-Fi, a secure element for keys and credentials, and small efficient CPU cores.',
        'Leaves out or minimises a big GPU and high-performance cores.',
        'Explains sleeping most of the time with a tiny always-on block (motion sensor or DSP) waking the rest.',
        'Chooses a standard low-power SoC for cost and time to market (ASIC only at very high volume; FPGA only for prototyping).'
      ],
      model: `<p><b>Include:</b> a couple of small, efficient CPU cores to run the firmware; an <b>ISP</b> to turn the sensor's output into usable video; a <b>media engine</b> to encode H.264/H.265 clips; a small <b>NPU</b> for person detection; a <b>DSP</b> for audio (echo cancelling for the intercom); <b>Wi-Fi</b>; and a <b>secure element</b> holding the device's keys and Wi-Fi credentials.</p>
        <p><b>Leave out or keep small:</b> no large GPU (nothing to draw), no high-performance cores, modest RAM.</p>
        <p><b>Low power:</b> almost everything is switched off. A motion sensor or a tiny always-on DSP watches for movement; only then does it wake the camera, ISP and NPU. If the NPU sees a person, the media engine records and Wi-Fi sends the clip; then everything sleeps again. Specialist blocks finish their work in a fraction of the energy the CPU would need.</p>
        <p><b>Which chip:</b> a standard low-power camera SoC from a chip vendor: cheap, available now, and already has these blocks. Use an FPGA only to prototype custom features; a custom ASIC only makes sense at very high volumes.</p>`,
      hint: 'Follow one visitor from motion to the owner\'s phone, and name the block for each step. Then ask what can sleep.'
    }
  });
})();
