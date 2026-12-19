(function () {
  window.LESSONS.push({
    id: 'ram',
    title: 'RAM: Types, Speeds and Channels',
    summary: 'What RAM does and why it forgets, how DRAM is packaged (DIMMs, SO-DIMMs, soldered LPDDR, unified memory), DDR generations and what "DDR5-6000 CL30" means, bandwidth and channels, real latency in nanoseconds, and ECC memory.',
    sections: [
      {
        heading: 'What RAM is for',
        html: `
          <p><b>RAM</b> (random-access memory) is the computer's working memory: everything that is open right now lives there. The operating system, your browser tabs, the document you are editing, the game level you are playing. The CPU can reach any byte of it in about 80 to 100 nanoseconds, roughly a thousand times faster than an SSD.</p>
          <p>RAM is <b>volatile</b>: it loses everything when the power goes off. As you saw in Chapter 3, each bit of main memory is a tiny capacitor (DRAM) that leaks and must be refreshed many times a second. That is why unsaved work disappears in a power cut, and why "opening" a file means copying it from storage into RAM.</p>`
      },
      {
        heading: 'How RAM is packaged',
        html: `
          <ul>
            <li><b>DIMM</b>: the long memory stick in desktop PCs. You can add or replace them.</li>
            <li><b>SO-DIMM</b>: a shorter stick used in some laptops and mini PCs.</li>
            <li><b>Soldered LPDDR</b> ("low-power DDR"): chips soldered onto the board of thin laptops, tablets and phones. It uses less power and space, but cannot be upgraded.</li>
            <li><b>Unified memory in the package</b>: Apple Silicon and phone SoCs place LPDDR right beside the chip, shared by CPU, GPU and NPU (Chapter 5).</li>
          </ul>
          <p>On a stick you will see several black DRAM chips on each side. Together they deliver 64 bits (8 bytes) per transfer; ECC sticks add an extra chip's worth of bits for error checking.</p>`
      },
      {
        heading: 'DDR generations and speeds',
        html: `
          <p>Almost all RAM today is <b>DDR SDRAM</b>: "double data rate", because it sends data on both the rising and the falling edge of its clock. Each generation roughly doubles the speed and lowers the voltage, and is physically incompatible with the last, so a DDR5 stick will not fit a DDR4 slot.</p>
          <table class="tbl">
            <tr><th>Generation</th><th>Introduced</th><th>Typical speeds (MT/s)</th></tr>
            <tr><td>DDR3</td><td>2007</td><td>1066 to 2133</td></tr>
            <tr><td>DDR4</td><td>2014</td><td>2133 to 3200 (more with overclocking)</td></tr>
            <tr><td>DDR5</td><td>2021</td><td>4800 to 6400 and up</td></tr>
          </table>
          <p>A label such as <b>DDR5-6000</b> means 6000 million transfers per second (MT/s; often loosely written "6000 MHz"). Each transfer moves 8 bytes, so one stick's channel moves 6000 × 8 = <b>48 GB/s</b>.</p>`
      },
      {
        heading: 'Channels and bandwidth',
        html: `
          <p>The CPU's memory controller has several <b>channels</b>, independent paths to memory that work at the same time. Desktop and laptop chips usually have two, workstation chips four or eight, and Apple's larger chips effectively many more.</p>
          <pre class="code-block">bandwidth = transfers per second × 8 bytes × channels</pre>
          <p>Two DDR5-6000 sticks in dual channel give about 96 GB/s. One stick on its own gives half. That is why builders install RAM in <b>pairs</b>, in the slots the motherboard manual names (often the second and fourth), and why a laptop with one stick can have noticeably slower integrated graphics, which depends on memory bandwidth.</p>`,
        examples: [
          {
            code: `function bandwidthGBs(mts, channels, busBytes = 8) {
  return mts * 1e6 * busBytes * channels / 1e9;
}
console.log('DDR4-3200, dual channel:', bandwidthGBs(3200, 2), 'GB/s');
console.log('DDR5-6000, single stick:', bandwidthGBs(6000, 1), 'GB/s');
console.log('DDR5-6000, dual channel:', bandwidthGBs(6000, 2), 'GB/s');`
          }
        ]
      },
      {
        heading: 'Latency and timings',
        html: `
          <p>Bandwidth is how much data per second; <b>latency</b> is how long until the first byte arrives. RAM labels show latency as timings such as <b>CL30</b>: the CAS latency, counted in memory clock cycles. Because faster RAM has shorter cycles, compare in nanoseconds:</p>
          <pre class="code-block">true latency (ns) = CL × 2000 ÷ MT/s</pre>
          <p>DDR4-3200 CL16 is 16 × 2000 ÷ 3200 = 10 ns; DDR5-6000 CL30 is also 10 ns. New generations mostly bring more bandwidth, not lower latency, which is why CPU caches (Chapter 4) still matter so much.</p>
          <p><b>ECC</b> (error-correcting code) memory stores extra bits so it can detect and fix single-bit errors, caused for example by cosmic rays. Servers and workstations use it; most consumer PCs do not. DDR5 adds some error correction inside each chip, but that is not the same as full ECC.</p>`
      }
    ],
    mistakes: [
      'Thinking RAM keeps data with the power off: it is volatile; only storage keeps files.',
      'Installing a single stick when the board supports dual channel: it halves bandwidth.',
      'Comparing RAM by CL alone: convert to nanoseconds, because faster RAM has shorter cycles.',
      'Trying to put DDR5 in a DDR4 board: the generations are keyed differently and incompatible.'
    ],
    recap: [
      'RAM is fast, volatile working memory built from DRAM that must be refreshed.',
      'Desktops use DIMMs; laptops use SO-DIMMs or soldered LPDDR; SoCs use unified memory in the package.',
      'DDR5-6000 means 6000 MT/s; each transfer moves 8 bytes per channel.',
      'Bandwidth = MT/s × 8 bytes × channels; install sticks in pairs for dual channel.',
      'True latency = CL × 2000 ÷ MT/s (about 10 ns for most RAM); ECC fixes bit errors.'
    ],
    exercises: [
      {
        id: 'ram-est',
        kind: 'estimate',
        title: 'Memory bandwidth',
        instructions: '<p>A laptop has DDR5-5600 memory in dual channel. What is its peak bandwidth in <b>GB/s</b>?</p>',
        answer: 89.6,
        range: [89, 90],
        unit: 'GB/s',
        steps: '5600 million × 8 bytes × 2 channels = 89.6 billion bytes per second ≈ <b>89.6 GB/s</b>.',
        hint: 'MT/s × 8 × channels, then divide by 1000 for GB/s.'
      },
      {
        id: 'ram-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Two sticks or one?',
        instructions: '<p>A friend wants 32 GB of RAM in a desktop whose CPU has two memory channels. Which is the best buy?</p>',
        options: [
          { text: 'One 32 GB stick, to leave slots free', why: 'One stick runs in single channel: half the bandwidth.' },
          { text: 'Two matching 16 GB sticks in the slots the manual recommends', why: 'Yes: dual channel doubles bandwidth, and matched sticks run reliably together.' },
          { text: 'Four different 8 GB sticks from different brands', why: 'Mixed sticks may run at the slowest one\'s speed or be unstable, and four sticks can limit top speed.' },
          { text: 'It makes no difference', why: 'Channels matter, especially for integrated graphics.' }
        ],
        answer: 1,
        hint: 'How many channels does the CPU have?'
      },
      {
        id: 'ram-code',
        title: 'Compare RAM kits',
        instructions: `<p>Write <code>trueLatencyNs(mts, cl)</code> (= cl × 2000 ÷ mts) and <code>bandwidthGBs(mts, channels)</code> (= mts × 8 × channels ÷ 1000). Then write <code>compare(kits)</code> for a list like <code>{ name, mts, cl }</code> returning the names sorted by true latency (lowest first), using higher MT/s to break ties.</p>`,
        starter: `function trueLatencyNs(mts, cl) {
}

function bandwidthGBs(mts, channels) {
}

function compare(kits) {
}

console.log(trueLatencyNs(3200, 16), bandwidthGBs(6000, 2), compare([{ name: 'A', mts: 6000, cl: 36 }, { name: 'B', mts: 3200, cl: 16 }, { name: 'C', mts: 6000, cl: 30 }]));`,
        solution: `function trueLatencyNs(mts, cl) {
  return cl * 2000 / mts;
}

function bandwidthGBs(mts, channels) {
  return mts * 8 * channels / 1000;
}

function compare(kits) {
  return kits.slice()
    .sort((a, b) => trueLatencyNs(a.mts, a.cl) - trueLatencyNs(b.mts, b.cl) || b.mts - a.mts)
    .map((k) => k.name);
}

console.log(trueLatencyNs(3200, 16), bandwidthGBs(6000, 2), compare([{ name: 'A', mts: 6000, cl: 36 }, { name: 'B', mts: 3200, cl: 16 }, { name: 'C', mts: 6000, cl: 30 }]));`,
        tests: `
          test('DDR4-3200 CL16', () => assertEqual(trueLatencyNs(3200, 16), 10));
          test('DDR5-6000 CL30', () => assertEqual(trueLatencyNs(6000, 30), 10));
          test('dual-channel DDR5-6000', () => assertEqual(bandwidthGBs(6000, 2), 96));
          test('tie broken by speed', () => assertEqual(compare([{ name: 'A', mts: 6000, cl: 36 }, { name: 'B', mts: 3200, cl: 16 }, { name: 'C', mts: 6000, cl: 30 }]).join(), 'C,B,A'));
        `,
        hint: 'Sort with (a, b) => latencyA − latencyB || b.mts − a.mts.'
      }
    ],
    quiz: [
      { q: 'Why is unsaved work lost in a power cut?', options: ['RAM is volatile: DRAM loses its charge without power', 'The CPU deletes it', 'The SSD is wiped', 'The OS hides it'], answer: 0, explain: 'Only storage keeps data without power.' },
      { q: 'DDR5-6000 means…', options: ['6000 million transfers per second', '6000 GB of RAM', '6 GHz CPU', 'CL 6000'], answer: 0, explain: 'Often loosely called "6000 MHz".' },
      { q: 'Why install RAM sticks in pairs?', options: ['To use dual channel and double bandwidth', 'They look better', 'One stick cannot work alone', 'To use less power'], answer: 0, explain: 'Each channel works in parallel.' },
      { q: 'True latency of DDR4-3600 CL18?', options: ['10 ns', '18 ns', '3.6 ns', '20 ns'], answer: 0, explain: '18 × 2000 ÷ 3600 = 10.' },
      { q: 'Soldered LPDDR memory…', options: ['Saves power and space but cannot be upgraded', 'Is the fastest desktop memory', 'Is a kind of SSD', 'Can be swapped like a DIMM'], answer: 0, explain: 'Common in thin laptops and phones.' },
      { q: 'ECC memory…', options: ['Detects and corrects single-bit errors', 'Doubles capacity', 'Makes games faster', 'Is only used in phones'], answer: 0, explain: 'Standard in servers.' }
    ],
    project: {
      id: 'ram-project',
      title: 'A RAM configurator',
      instructions: `<p>Write <code>configure(board, sticks)</code>. <code>board</code> is <code>{ ddr, slots, channels, maxMts }</code> and <code>sticks</code> an array of <code>{ ddr, gb, mts, cl }</code>. Return:</p>
        <ul>
          <li><code>{ ok: false, reason }</code> if any stick's <code>ddr</code> differs from the board's (reason <code>'wrong generation'</code>) or there are more sticks than slots (<code>'not enough slots'</code>).</li>
          <li>Otherwise <code>{ ok: true, totalGB, mts, channelsUsed, bandwidthGBs, latencyNs }</code>: all sticks run at the <b>slowest</b> stick's speed (and no faster than <code>maxMts</code>) with the <b>highest</b> CL; <code>channelsUsed = min(number of sticks, board.channels)</code>; bandwidth = mts × 8 × channelsUsed ÷ 1000; latency = cl × 2000 ÷ mts, rounded to 2 decimals.</li>
        </ul>`,
      starter: `function configure(board, sticks) {
}

const board = { ddr: 5, slots: 4, channels: 2, maxMts: 6400 };
console.log(configure(board, [{ ddr: 5, gb: 16, mts: 6000, cl: 30 }, { ddr: 5, gb: 16, mts: 6000, cl: 30 }]));`,
      solution: `function configure(board, sticks) {
  if (sticks.some((s) => s.ddr !== board.ddr)) return { ok: false, reason: 'wrong generation' };
  if (sticks.length > board.slots) return { ok: false, reason: 'not enough slots' };
  const mts = Math.min(board.maxMts, ...sticks.map((s) => s.mts));
  const cl = Math.max(...sticks.map((s) => s.cl));
  const channelsUsed = Math.min(sticks.length, board.channels);
  return {
    ok: true,
    totalGB: sticks.reduce((t, s) => t + s.gb, 0),
    mts,
    channelsUsed,
    bandwidthGBs: mts * 8 * channelsUsed / 1000,
    latencyNs: Math.round(cl * 2000 / mts * 100) / 100
  };
}

const board = { ddr: 5, slots: 4, channels: 2, maxMts: 6400 };
console.log(configure(board, [{ ddr: 5, gb: 16, mts: 6000, cl: 30 }, { ddr: 5, gb: 16, mts: 6000, cl: 30 }]));`,
      tests: `
        const board = { ddr: 5, slots: 4, channels: 2, maxMts: 6400 };
        test('matched pair', () => { const r = configure(board, [{ ddr: 5, gb: 16, mts: 6000, cl: 30 }, { ddr: 5, gb: 16, mts: 6000, cl: 30 }]); assertEqual(r.totalGB, 32); assertEqual(r.bandwidthGBs, 96); assertEqual(r.latencyNs, 10); });
        test('single stick halves bandwidth', () => assertEqual(configure(board, [{ ddr: 5, gb: 32, mts: 6000, cl: 30 }]).bandwidthGBs, 48));
        test('mixed sticks run at the slowest', () => { const r = configure(board, [{ ddr: 5, gb: 16, mts: 6000, cl: 30 }, { ddr: 5, gb: 16, mts: 5200, cl: 40 }]); assertEqual(r.mts, 5200); assertEqual(r.latencyNs, 15.38); });
        test('board speed cap', () => assertEqual(configure(board, [{ ddr: 5, gb: 16, mts: 8000, cl: 38 }, { ddr: 5, gb: 16, mts: 8000, cl: 38 }]).mts, 6400));
        test('wrong generation', () => assertEqual(configure(board, [{ ddr: 4, gb: 16, mts: 3200, cl: 16 }]).reason, 'wrong generation'));
        test('too many sticks', () => assertEqual(configure({ ...board, slots: 2 }, [1, 2, 3].map(() => ({ ddr: 5, gb: 8, mts: 4800, cl: 40 }))).reason, 'not enough slots'));
        test('four sticks still use two channels', () => assertEqual(configure(board, [1, 2, 3, 4].map(() => ({ ddr: 5, gb: 8, mts: 4800, cl: 40 }))).channelsUsed, 2));
      `,
      hint: 'Check the two failure cases first. Then Math.min for speed (include board.maxMts), Math.max for CL.'
    }
  });
})();
