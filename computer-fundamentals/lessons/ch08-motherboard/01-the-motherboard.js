(function () {
  window.LESSONS.push({
    id: 'the-motherboard',
    title: 'The Motherboard',
    summary: 'The board that connects everything: what a motherboard does, its main parts (CPU socket, VRMs, memory slots, PCIe slots, M.2 slots, chipset, headers and the rear I/O panel), form factors from ATX to Mini-ITX, how laptops and phones fold all of it into one small board, and how to check whether parts are compatible.',
    sections: [
      {
        heading: 'What a motherboard does',
        html: `
          <p>The <b>motherboard</b> (or mainboard, or logic board on a Mac) is the large circuit board every other part plugs into. It does three jobs:</p>
          <ul>
            <li><b>Connects</b> the parts: thousands of copper traces carry data between the CPU, memory, storage, graphics card and ports.</li>
            <li><b>Powers</b> them: it takes power from the power supply and converts it to the exact voltages each chip needs.</li>
            <li><b>Starts</b> the computer: it holds the firmware (BIOS or UEFI, lesson 3) that wakes the hardware and finds an operating system.</li>
          </ul>
          <p>The board itself does not compute. It is closer to a city's road network and power grid: everything depends on it, and it decides what can be connected and how fast.</p>`
      },
      {
        heading: 'The main parts',
        html: `
          <table class="tbl">
            <tr><th>Part</th><th>What it is for</th></tr>
            <tr><td><b>CPU socket</b></td><td>Holds the processor. Each socket fits only certain CPUs: Intel LGA 1700 or 1851, AMD AM5, for example. LGA sockets have the pins on the board; older AMD chips had pins on the CPU.</td></tr>
            <tr><td><b>VRMs</b> (voltage regulator modules)</td><td>Turn the 12 V from the power supply into the roughly 1 V the CPU needs, at up to 200+ amps. Good VRMs (often under heatsinks) let a fast CPU hold its boost clock.</td></tr>
            <tr><td><b>Memory slots</b> (DIMM)</td><td>Two or four slots for RAM, wired as channels (Chapter 6). The board decides DDR4 or DDR5; they do not mix.</td></tr>
            <tr><td><b>PCIe slots</b></td><td>Long slots for a graphics card and other expansion cards (lesson 2).</td></tr>
            <tr><td><b>M.2 slots</b></td><td>For NVMe SSDs (Chapter 7), often with a small heatsink.</td></tr>
            <tr><td><b>Chipset</b></td><td>A helper chip that provides extra USB ports, SATA ports, PCIe lanes and networking, connected to the CPU by one fast link.</td></tr>
            <tr><td><b>Rear I/O panel</b></td><td>The ports on the back: USB, network, audio, video outputs for the CPU's built-in graphics.</td></tr>
            <tr><td><b>Headers</b></td><td>Small pin connectors for case fans, front-panel USB and audio, the power button and lights.</td></tr>
            <tr><td><b>Power connectors</b></td><td>A 24-pin main connector and one or two 8-pin CPU connectors from the power supply.</td></tr>
            <tr><td><b>Firmware chip and battery</b></td><td>A flash chip holds the UEFI firmware; a coin battery keeps the clock running when unplugged.</td></tr>
          </table>`
      },
      {
        heading: 'Form factors',
        html: `
          <p>A <b>form factor</b> is a standard size and screw layout, so boards fit cases from any maker:</p>
          <table class="tbl">
            <tr><th>Form factor</th><th>Size</th><th>Typical slots</th></tr>
            <tr><td><b>ATX</b></td><td>305 × 244 mm</td><td>4 RAM, 3 or more PCIe, several M.2</td></tr>
            <tr><td><b>Micro-ATX</b></td><td>244 × 244 mm</td><td>2 to 4 RAM, 2 to 4 PCIe</td></tr>
            <tr><td><b>Mini-ITX</b></td><td>170 × 170 mm</td><td>2 RAM, 1 PCIe, 1 or 2 M.2</td></tr>
            <tr><td><b>E-ATX</b></td><td>305 × 330 mm</td><td>Workstations and servers with more of everything</td></tr>
          </table>
          <p>Smaller boards make smaller computers but have fewer slots and less room for cooling.</p>`
      },
      {
        heading: 'Laptops, Macs and phones',
        html: `
          <p>Laptops, phones and Apple Silicon Macs do not use standard boards. Everything is designed as one compact <b>logic board</b>: the processor (often a system on a chip, Chapter 5), memory and storage are usually <b>soldered</b> on, with only a few connectors for the battery, screen, keyboard and ports.</p>
          <p>The gains are size, battery life and speed (short wires). The cost is that you cannot upgrade RAM or storage later, and a single failed chip can mean replacing the whole board. So choose enough memory and storage when you buy.</p>`
      },
      {
        heading: 'Will these parts fit together?',
        html: `
          <p>When building or upgrading a desktop, check:</p>
          <ol>
            <li><b>CPU and socket</b>: the CPU must match the socket, and the board's firmware must support that CPU (sometimes after an update).</li>
            <li><b>RAM type</b>: DDR4 or DDR5, as the board requires.</li>
            <li><b>Size</b>: the board fits the case (ATX case takes ATX, Micro-ATX and Mini-ITX); the graphics card and CPU cooler fit inside it.</li>
            <li><b>Power</b>: the power supply has enough watts and the right connectors (lesson 6).</li>
            <li><b>Storage</b>: enough M.2 and SATA slots; some slots share lanes and switch others off.</li>
          </ol>
          <p>The board's manual has a page of these rules; tools such as PCPartPicker check many of them automatically.</p>`
      }
    ],
    mistakes: [
      'Buying a CPU for the wrong socket, or one the board\'s firmware does not support yet.',
      'Trying to put DDR4 memory in a DDR5 board (the notch is in a different place).',
      'Forgetting the 8-pin CPU power connector, so the computer will not start.',
      'Expecting to upgrade a laptop\'s or Mac\'s soldered RAM later.'
    ],
    recap: [
      'The motherboard connects, powers and starts every part.',
      'Key parts: CPU socket, VRMs, memory slots, PCIe and M.2 slots, chipset, rear I/O, headers.',
      'Form factors (ATX, Micro-ATX, Mini-ITX) are standard sizes so boards fit cases.',
      'Laptops and phones use one custom logic board, often with soldered memory and storage.',
      'Check socket, RAM type, size, power and slots before buying parts.'
    ],
    exercises: [
      {
        id: 'mobo-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which part does that?',
        instructions: '<p>Match each job to the motherboard part that does it.</p>',
        buckets: ['CPU socket', 'VRMs', 'Chipset', 'Headers', 'Firmware chip'],
        items: [
          { text: 'Converts 12 V into about 1 V at high current for the processor', bucket: 'VRMs', why: 'Voltage regulators.' },
          { text: 'Adds extra USB and SATA ports linked to the CPU', bucket: 'Chipset', why: 'The helper chip.' },
          { text: 'Holds the code that runs first when you press the power button', bucket: 'Firmware chip', why: 'UEFI lives in flash on the board.' },
          { text: 'Connects the case\'s power button and fans', bucket: 'Headers', why: 'Small pin connectors.' },
          { text: 'Decides which processors can be fitted', bucket: 'CPU socket', why: 'Each socket fits one family.' }
        ],
        hint: 'Think: power, extra ports, startup code, case wiring, processor fit.'
      },
      {
        id: 'mobo-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Small living-room PC',
        instructions: '<p>Mia wants a tiny PC under the TV with one graphics card and one SSD. Which board form factor fits best?</p>',
        options: [
          { text: 'Mini-ITX', why: 'Small, with exactly one PCIe slot and an M.2 slot: all Mia needs.' },
          { text: 'E-ATX', why: 'Far too big for a small case.' },
          { text: 'ATX', why: 'Works, but needs a much larger case.' },
          { text: 'A laptop logic board', why: 'Not sold as a standard part for cases.' }
        ],
        answer: 0,
        hint: 'Count the slots Mia needs, then pick the smallest board with them.'
      },
      {
        id: 'mobo-code',
        title: 'Compatibility checker',
        instructions: `<p>Write <code>check(build)</code> that returns an array of problems (empty if all is fine). <code>build</code> looks like:</p>
          <pre>{ cpu: { socket: 'AM5' }, board: { socket: 'AM5', ram: 'DDR5', size: 'ATX', m2: 2 },
  ram: { type: 'DDR5' }, caseFits: ['ATX', 'Micro-ATX', 'Mini-ITX'], ssds: 1 }</pre>
          <p>Report, in this order and with exactly these texts: <code>'socket'</code> if the CPU and board sockets differ, <code>'ram'</code> if the RAM type is wrong, <code>'case'</code> if the board size is not in <code>caseFits</code>, <code>'m2'</code> if there are more SSDs than M.2 slots.</p>`,
        starter: `function check(build) {
}

console.log(check({ cpu: { socket: 'AM5' }, board: { socket: 'LGA1700', ram: 'DDR5', size: 'ATX', m2: 2 }, ram: { type: 'DDR4' }, caseFits: ['Mini-ITX'], ssds: 3 }));`,
        solution: `function check(build) {
  const out = [];
  if (build.cpu.socket !== build.board.socket) out.push('socket');
  if (build.ram.type !== build.board.ram) out.push('ram');
  if (!build.caseFits.includes(build.board.size)) out.push('case');
  if (build.ssds > build.board.m2) out.push('m2');
  return out;
}

console.log(check({ cpu: { socket: 'AM5' }, board: { socket: 'LGA1700', ram: 'DDR5', size: 'ATX', m2: 2 }, ram: { type: 'DDR4' }, caseFits: ['Mini-ITX'], ssds: 3 }));`,
        tests: `
          const good = { cpu: { socket: 'AM5' }, board: { socket: 'AM5', ram: 'DDR5', size: 'ATX', m2: 2 }, ram: { type: 'DDR5' }, caseFits: ['ATX', 'Micro-ATX', 'Mini-ITX'], ssds: 1 };
          test('a good build', () => assertEqual(check(good).length, 0));
          test('everything wrong', () => assertEqual(check({ cpu: { socket: 'AM5' }, board: { socket: 'LGA1700', ram: 'DDR5', size: 'ATX', m2: 2 }, ram: { type: 'DDR4' }, caseFits: ['Mini-ITX'], ssds: 3 }).join(), 'socket,ram,case,m2'));
          test('only RAM', () => assertEqual(check(Object.assign({}, good, { ram: { type: 'DDR4' } })).join(), 'ram'));
          test('exactly enough M.2', () => assertEqual(check(Object.assign({}, good, { ssds: 2 })).length, 0));
        `,
        hint: 'Four simple ifs, each pushing a word into an array.'
      }
    ],
    quiz: [
      { q: 'Which part turns the power supply\'s 12 V into the CPU\'s roughly 1 V?', options: ['The chipset', 'The VRMs', 'The PCIe slot', 'The coin battery'], answer: 1, explain: 'Voltage regulator modules.' },
      { q: 'A Mini-ITX board typically has how many PCIe slots for cards?', options: ['One', 'Four', 'Seven', 'None'], answer: 0, explain: 'It is 17 × 17 cm.' },
      { q: 'What does the chipset do?', options: ['Runs your programs', 'Provides extra USB, SATA and PCIe connections linked to the CPU', 'Stores your files', 'Draws the screen'], answer: 1, explain: 'A helper hub.' },
      { q: 'Why can you rarely upgrade the RAM in a thin laptop?', options: ['It is soldered onto the logic board', 'It is too fast', 'Laptops have no RAM', 'The OS forbids it'], answer: 0, explain: 'Smaller and faster, but fixed.' },
      { q: 'The coin battery on a motherboard…', options: ['Keeps the clock and settings when the computer is unplugged', 'Powers the CPU', 'Charges the laptop', 'Runs the fans'], answer: 0, explain: 'Modern boards keep settings in flash, but the clock still needs it.' },
      { q: 'An ATX case can usually take…', options: ['Only ATX boards', 'ATX, Micro-ATX and Mini-ITX boards', 'Only Mini-ITX boards', 'Any laptop board'], answer: 1, explain: 'Smaller boards use a subset of the same screw holes.' }
    ],
    project: {
      id: 'mobo-project',
      kind: 'decision',
      title: 'Read a motherboard spec sheet',
      instructions: `<p>A shop lists this board:</p>
        <p><i>"B650M, Socket AM5, Micro-ATX. 4 × DDR5 DIMM, up to 192 GB. 1 × PCIe 4.0 ×16, 1 × PCIe 4.0 ×1. 2 × M.2 (1 × PCIe 5.0 ×4, 1 × PCIe 4.0 ×4). 4 × SATA. Rear: 6 × USB-A, 1 × USB-C 10 Gbps, HDMI, DisplayPort, 2.5 Gb Ethernet, Wi-Fi 6E, audio."</i></p>`,
      prompts: [
        { label: 'Which CPUs and which RAM can go in it?', rows: 2 },
        { label: 'What size of case does it need, and how many graphics cards can it hold?', rows: 2 },
        { label: 'How many SSDs can you fit, and which slot is fastest?', rows: 2 },
        { label: 'When would you use the HDMI and DisplayPort on the back?', rows: 2 }
      ],
      checklist: [
        'AM5 CPUs (AMD Ryzen 7000 and later) and DDR5 only',
        'Micro-ATX or larger case; one graphics card in the ×16 slot',
        'Two NVMe SSDs on M.2 (the PCIe 5.0 one is fastest) plus up to four SATA drives',
        'The rear video outputs only work with a CPU that has built-in graphics'
      ],
      model: `<p><b>CPU and RAM</b>: AMD Ryzen chips for Socket AM5 (7000 series and newer), DDR5 memory only, up to 192 GB in four sticks (two sticks are usually faster).</p>
        <p><b>Case and graphics</b>: Micro-ATX, so a Micro-ATX or ATX case. One graphics card in the PCIe 4.0 ×16 slot; the ×1 slot suits a small card such as a capture or network card.</p>
        <p><b>Storage</b>: two NVMe SSDs (the PCIe 5.0 ×4 slot is the fastest, so put the system drive there) plus up to four SATA SSDs or hard disks.</p>
        <p><b>Video outputs</b>: they carry the picture from the CPU's built-in graphics. With a graphics card, plug the monitor into the card instead.</p>`,
      hint: 'Read each part of the line: socket, size, memory, slots, ports.'
    }
  });
})();
