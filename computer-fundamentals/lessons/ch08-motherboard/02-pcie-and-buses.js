(function () {
  window.LESSONS.push({
    id: 'pcie-and-buses',
    title: 'Buses and PCIe',
    summary: 'How data travels between parts: what a bus is, why modern computers replaced wide shared buses with fast serial links, PCI Express lanes, generations and slot sizes, how many lanes a CPU has and how they are shared between the graphics card, SSDs and the chipset, and what happens when a card runs with fewer lanes.',
    sections: [
      {
        heading: 'What a bus is',
        html: `
          <p>A <b>bus</b> is a set of wires and rules for moving data between parts. Chapter 1 met the three buses of the von Neumann design: the <b>address bus</b> (where), the <b>data bus</b> (what) and the <b>control bus</b> (read or write, and when).</p>
          <p>Every bus has a <b>width</b> (how many bits move at once), a <b>clock</b> or transfer rate (how many times per second), and so a <b>bandwidth</b>:</p>
          <p style="text-align:center"><b>bandwidth = width × transfers per second</b></p>
          <p>A 64-bit memory bus at 6,000 million transfers per second moves 8 bytes × 6,000 M = 48 GB/s, the DDR5 figure from Chapter 6.</p>`
      },
      {
        heading: 'From parallel to serial',
        html: `
          <p>Older computers used wide <b>parallel</b> buses shared by every card: the PCI bus sent 32 bits at once at 33 MHz (133 MB/s), and only one device could talk at a time. Making them faster failed, because at high speed the signals on 32 wires arrive at slightly different times (<b>skew</b>) and interfere with each other.</p>
          <p>Modern links are <b>serial</b>: one pair of wires per direction, run extremely fast (billions of bits per second), with the clock embedded in the signal. Each device gets its own <b>point-to-point</b> link instead of sharing. PCI Express, USB, SATA, Thunderbolt and Ethernet all work this way. To go faster, you add more pairs side by side, called <b>lanes</b>.</p>`
      },
      {
        heading: 'PCI Express lanes and generations',
        html: `
          <p>A <b>PCIe lane</b> is two pairs of wires: one sending, one receiving, both at once. Links are built from 1, 4, 8 or 16 lanes, written <b>×1</b>, <b>×4</b>, <b>×8</b>, <b>×16</b>. Each generation doubles the speed per lane:</p>
          <table class="tbl">
            <tr><th>Generation</th><th>Year</th><th>Per lane (each way)</th><th>×4 (an NVMe SSD)</th><th>×16 (a graphics card)</th></tr>
            <tr><td>PCIe 3.0</td><td>2010</td><td>≈ 1 GB/s</td><td>≈ 3.9 GB/s</td><td>≈ 15.8 GB/s</td></tr>
            <tr><td>PCIe 4.0</td><td>2017</td><td>≈ 2 GB/s</td><td>≈ 7.9 GB/s</td><td>≈ 31.5 GB/s</td></tr>
            <tr><td>PCIe 5.0</td><td>2019</td><td>≈ 3.9 GB/s</td><td>≈ 15.8 GB/s</td><td>≈ 63 GB/s</td></tr>
            <tr><td>PCIe 6.0</td><td>2022</td><td>≈ 7.6 GB/s</td><td>≈ 30 GB/s</td><td>≈ 121 GB/s</td></tr>
          </table>
          <p>PCIe is <b>backwards and forwards compatible</b>: any card works in any slot, running at the lower generation and the fewer lanes of the two. A PCIe 4.0 SSD in a PCIe 3.0 slot works, at PCIe 3.0 speed.</p>`,
        examples: [
          {
            code: `// raw rate in gigatransfers per second and line encoding efficiency
const GEN = { 3: [8, 128 / 130], 4: [16, 128 / 130], 5: [32, 128 / 130] };
function gbPerSec(gen, lanes) {
  const [gt, eff] = GEN[gen];
  return gt * eff / 8 * lanes;          // bits -> bytes
}
for (const g of [3, 4, 5]) console.log('PCIe ' + g + '.0 x16:', gbPerSec(g, 16).toFixed(1), 'GB/s each way');`
          }
        ]
      },
      {
        heading: 'Slots and lane budgets',
        html: `
          <p>A <b>physical slot</b> size does not guarantee its <b>electrical</b> lanes: a full-length ×16 slot may be wired for only ×4. The manual says, for example, "PCIe ×16 slot (×4 mode)".</p>
          <p>Lanes are a limited budget. A typical desktop CPU provides about 20 to 28 lanes:</p>
          <ul>
            <li>16 for the graphics card,</li>
            <li>4 for the first M.2 SSD (sometimes 8 for two),</li>
            <li>4 for the link to the chipset, which then shares that link between everything it provides: more M.2 slots, SATA, USB, Wi-Fi and Ethernet.</li>
          </ul>
          <p>That is why the manual warns that using one M.2 slot may disable some SATA ports, or drop the graphics slot to ×8. Workstation CPUs have 64 to 128 lanes for many GPUs and SSDs.</p>`
      },
      {
        heading: 'Does ×8 instead of ×16 matter?',
        html: `
          <p>Often less than you would think. A graphics card mostly works from its own VRAM (Chapter 5), so it rarely uses the full link. Tests typically show only a few percent loss for a high-end card at PCIe 4.0 ×8 compared with ×16.</p>
          <p>It matters more when a lot of data crosses the link: cards with little VRAM that keep fetching from system RAM, AI training that streams data, or fast SSDs, which really can use all four lanes.</p>`
      }
    ],
    mistakes: [
      'Assuming a full-length slot has 16 lanes: check its electrical lanes in the manual.',
      'Thinking a newer card will not work in an older slot: PCIe is compatible, just slower.',
      'Forgetting that the chipset\'s devices all share one link to the CPU.',
      'Quoting both directions added together as one speed: PCIe speeds are usually given each way.'
    ],
    recap: [
      'A bus moves data; bandwidth = width × transfers per second.',
      'Modern links are fast serial point-to-point lanes, not wide shared parallel buses.',
      'Each PCIe generation doubles the speed per lane; links have 1, 4, 8 or 16 lanes.',
      'Cards and slots are compatible; the link runs at the lower generation and fewer lanes.',
      'CPUs have a limited lane budget shared between the GPU, SSDs and the chipset.'
    ],
    exercises: [
      {
        id: 'pcie-est',
        kind: 'estimate',
        title: 'A PCIe 4.0 SSD in an old slot',
        instructions: '<p>An SSD rated at 7 GB/s (PCIe 4.0 ×4) goes into a PCIe 3.0 ×4 slot. Roughly what is the most it can now read, in <b>GB/s</b>?</p>',
        answer: 3.9,
        range: [3.5, 4.1],
        unit: 'GB/s',
        steps: 'The link runs at PCIe 3.0: about 1 GB/s per lane × 4 lanes ≈ <b>3.9 GB/s</b>. Still very fast for everyday use, since random reads are what you feel.',
        hint: 'The link runs at the older generation. Use the per-lane figure.'
      },
      {
        id: 'pcie-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Parallel or serial?',
        instructions: '<p>Sort each connection by how it sends data.</p>',
        buckets: ['Parallel (many bits at once on many wires)', 'Serial (fast lanes)'],
        items: [
          { text: 'The old PCI expansion bus', bucket: 'Parallel (many bits at once on many wires)', why: '32 bits wide at 33 MHz.' },
          { text: 'PCI Express', bucket: 'Serial (fast lanes)', why: 'Lanes of serial pairs.' },
          { text: 'USB', bucket: 'Serial (fast lanes)', why: 'Universal Serial Bus.' },
          { text: 'Old printer cables (the "parallel port")', bucket: 'Parallel (many bits at once on many wires)', why: '8 data wires.' },
          { text: 'SATA', bucket: 'Serial (fast lanes)', why: 'Serial ATA replaced parallel ATA (IDE).' },
          { text: 'The 64-bit memory bus between CPU and RAM', bucket: 'Parallel (many bits at once on many wires)', why: 'Very short traces make wide parallel still work for memory.' }
        ],
        hint: 'Many protocols say it in their name.'
      },
      {
        id: 'pcie-code',
        title: 'Link speed calculator',
        instructions: `<p>Write <code>linkSpeed(cardGen, cardLanes, slotGen, slotLanes)</code> returning the speed in GB/s each way, rounded to one decimal, for the negotiated link (lower generation, fewer lanes). Per-lane speeds: gen 3 = 0.985, gen 4 = 1.969, gen 5 = 3.938, gen 6 = 7.563 GB/s.</p>`,
        starter: `function linkSpeed(cardGen, cardLanes, slotGen, slotLanes) {
}

console.log(linkSpeed(4, 16, 4, 16), linkSpeed(4, 4, 3, 4), linkSpeed(5, 16, 4, 8));`,
        solution: `function linkSpeed(cardGen, cardLanes, slotGen, slotLanes) {
  const PER = { 3: 0.985, 4: 1.969, 5: 3.938, 6: 7.563 };
  const gen = Math.min(cardGen, slotGen), lanes = Math.min(cardLanes, slotLanes);
  return Math.round(PER[gen] * lanes * 10) / 10;
}

console.log(linkSpeed(4, 16, 4, 16), linkSpeed(4, 4, 3, 4), linkSpeed(5, 16, 4, 8));`,
        tests: `
          test('PCIe 4.0 x16', () => assertEqual(linkSpeed(4, 16, 4, 16), 31.5));
          test('new SSD in old slot', () => assertEqual(linkSpeed(4, 4, 3, 4), 3.9));
          test('fewer lanes and older slot', () => assertEqual(linkSpeed(5, 16, 4, 8), 15.8));
          test('old card in new slot', () => assertEqual(linkSpeed(3, 16, 5, 16), 15.8));
          test('x1', () => assertEqual(linkSpeed(6, 1, 6, 4), 7.6));
        `,
        hint: 'Take the minimum generation and the minimum lanes, then multiply.'
      }
    ],
    quiz: [
      { q: 'Why did computers move from wide parallel buses to serial links?', options: ['Serial is cheaper to print', 'At high speeds, signals on many parallel wires drift apart and interfere', 'Parallel buses used too little power', 'Serial needs no clock'], answer: 1, explain: 'Skew and crosstalk.' },
      { q: 'One PCIe lane is…', options: ['One wire', 'A pair for sending and a pair for receiving', '16 wires', 'A slot'], answer: 1, explain: 'Full duplex.' },
      { q: 'Each new PCIe generation roughly…', options: ['Doubles the speed per lane', 'Adds one lane', 'Halves the power', 'Changes the slot shape'], answer: 0, explain: '1, 2, 4, 8 GB/s per lane.' },
      { q: 'A PCIe 5.0 graphics card in a PCIe 4.0 slot…', options: ['Will not fit', 'Works at PCIe 4.0 speed', 'Damages the slot', 'Runs at PCIe 5.0 anyway'], answer: 1, explain: 'Compatible, at the lower generation.' },
      { q: 'What does "×16 slot (×4 mode)" mean?', options: ['A full-size slot wired with only 4 lanes', 'Four slots', 'It is four times faster', 'It needs four cards'], answer: 0, explain: 'Physical size is not electrical lanes.' },
      { q: 'Devices on the chipset (extra M.2, SATA, USB) share…', options: ['Nothing', 'One link from the chipset to the CPU', 'The graphics card\'s VRAM', 'The power button'], answer: 1, explain: 'Usually a ×4 link.' }
    ],
    project: {
      id: 'pcie-project',
      title: 'Plan the lane budget',
      instructions: `<p>Write <code>assign(cpuLanes, devices)</code>. Each device is <code>{ name, wants, min }</code> (lanes it would like, and the fewest it can work with). Devices are listed by priority. Give each device as many lanes as it wants while lanes remain, but never less than its <code>min</code>; if even <code>min</code> does not fit, it gets 0 and goes on the chipset. Lane counts must be 1, 2, 4, 8 or 16: round any leftover down to the nearest of these. Return <code>{ name: lanes }</code>.</p>
        <p>Example: 24 lanes, GPU wants 16 (min 8), SSD1 wants 4 (min 4), SSD2 wants 4 (min 4), chipset link wants 4 (min 4) → GPU 16, SSD1 4, SSD2 4, chipset 0 (no lanes left).</p>`,
      starter: `function assign(cpuLanes, devices) {
}

console.log(assign(24, [
  { name: 'gpu', wants: 16, min: 8 }, { name: 'ssd1', wants: 4, min: 4 },
  { name: 'ssd2', wants: 4, min: 4 }, { name: 'chipset', wants: 4, min: 4 }
]));`,
      solution: `function assign(cpuLanes, devices) {
  const SIZES = [16, 8, 4, 2, 1];
  let left = cpuLanes;
  const out = {};
  for (const d of devices) {
    const can = Math.min(d.wants, left);
    const lanes = SIZES.find((s) => s <= can) || 0;
    if (lanes >= d.min) { out[d.name] = lanes; left -= lanes; }
    else out[d.name] = 0;
  }
  return out;
}

console.log(assign(24, [
  { name: 'gpu', wants: 16, min: 8 }, { name: 'ssd1', wants: 4, min: 4 },
  { name: 'ssd2', wants: 4, min: 4 }, { name: 'chipset', wants: 4, min: 4 }
]));`,
      tests: `
        const devs = [{ name: 'gpu', wants: 16, min: 8 }, { name: 'ssd1', wants: 4, min: 4 }, { name: 'ssd2', wants: 4, min: 4 }, { name: 'chipset', wants: 4, min: 4 }];
        test('the example', () => assertEqual(JSON.stringify(assign(24, devs)), JSON.stringify({ gpu: 16, ssd1: 4, ssd2: 4, chipset: 0 })));
        test('28 lanes fit everything', () => assertEqual(assign(28, devs).chipset, 4));
        test('GPU drops to x8 when short', () => assertEqual(JSON.stringify(assign(12, devs)), JSON.stringify({ gpu: 8, ssd1: 4, ssd2: 0, chipset: 0 })));
        test('round down to a valid size', () => assertEqual(assign(14, [{ name: 'gpu', wants: 16, min: 1 }]).gpu, 8));
      `,
      hint: 'Track the lanes left. For each device, find the largest valid size not more than min(wants, left), then compare it with min.'
    }
  });
})();
