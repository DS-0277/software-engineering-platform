(function () {
  window.LESSONS.push({
    id: 'clock-and-performance',
    title: 'Clock Speed, Performance, Power and Heat',
    summary: 'What gigahertz really measures, why a 3 GHz chip can beat a 4 GHz one (instructions per cycle), base and boost clocks, the simple formula for CPU time, where the heat comes from, TDP and cooling, thermal throttling, and how to compare processors fairly with benchmarks.',
    sections: [
      {
        heading: 'The clock',
        html: `
          <p>Inside every CPU a <b>clock</b> ticks: a signal that flips between 0 and 1 at a steady rate, like a conductor's beat. On each tick the flip-flops from Chapter 3 capture new values, and the circuits move one step forward. The rate is measured in <b>hertz</b> (ticks per second):</p>
          <ul>
            <li>1 MHz = 1 million ticks a second (early 1980s home computers).</li>
            <li>1 GHz = 1 billion ticks a second.</li>
            <li>A 4 GHz core ticks every 0.25 nanoseconds. In that time, light travels only about 7.5 cm.</li>
          </ul>
          <p>Clock speed rose a thousand times between 1980 and 2005, then mostly stopped at around 3 to 6 GHz. The reason is heat, which we come to below.</p>`
      },
      {
        heading: 'Instructions per cycle',
        html: `
          <p>Clock speed is only half the story. What matters is how much work gets done per tick. This is called <b>IPC</b> (instructions per cycle). An old CPU might need several cycles per instruction; a modern core can finish 4 to 8 instructions in a single cycle, using the tricks in the pipelining lesson.</p>
          <p>The basic performance formula:</p>
          <pre class="code-block">CPU time = instructions ÷ (IPC × clock speed)</pre>
          <p>So a 3.5 GHz core with an IPC of 6 does 21 billion instructions per second, while a 5 GHz core with an IPC of 3 does only 15 billion. This is why a newer laptop chip at a lower clock often beats an older desktop chip at a higher one, and why you cannot compare Intel, AMD and Apple chips by gigahertz alone.</p>`,
        examples: [
          {
            code: `function cpuTime(instructions, ipc, ghz) {
  return instructions / (ipc * ghz * 1e9);     // seconds
}

const job = 60e9;                                 // 60 billion instructions
console.log('old core, 4.5 GHz, IPC 2:', cpuTime(job, 2, 4.5).toFixed(2), 's');
console.log('new core, 3.5 GHz, IPC 6:', cpuTime(job, 6, 3.5).toFixed(2), 's');`
          }
        ]
      },
      {
        heading: 'Base clock and boost clock',
        html: `
          <p>A processor spec usually gives two numbers, for example "base 2.4 GHz, boost up to 5.0 GHz".</p>
          <ul>
            <li><b>Base clock:</b> the speed the chip can hold forever, on every core, within its rated power.</li>
            <li><b>Boost clock</b> (Intel Turbo Boost, AMD Precision Boost): a higher speed the chip uses for short bursts, or on one or two busy cores, while it is cool enough and has power to spare.</li>
          </ul>
          <p>When idle, the CPU drops far below base (sometimes under 1 GHz) to save power. It changes speed thousands of times a second. <b>Overclocking</b> means pushing the clock past the maker's limits; it needs better cooling and can make the system unstable.</p>`
      },
      {
        heading: 'Power and heat',
        html: `
          <p>Every time a transistor switches, a tiny amount of energy turns into heat. Roughly, the power a chip uses grows with:</p>
          <pre class="code-block">power ≈ capacitance × voltage² × frequency</pre>
          <p>Higher clocks also need higher voltage to switch reliably, and voltage is squared, so the last few hundred megahertz cost a lot of extra power. A chip running 20% faster can easily use 50% more power. Around 2005 chips hit this <b>power wall</b>: they could not get rid of the heat. Designers turned to more cores instead (next lesson).</p>
          <ul>
            <li><b>TDP</b> (thermal design power) is the heat, in watts, the cooling should be designed to remove. Phones use a few watts, thin laptops around 15 to 30 W, desktops 65 to 250 W.</li>
            <li><b>Cooling</b>: a heat spreader and thermal paste move heat into a <b>heatsink</b>, then fans (or liquid) carry it away. Fanless laptops and phones rely on the case itself.</li>
            <li><b>Thermal throttling</b>: when the chip reaches its temperature limit (often around 95 to 105 °C), it lowers its clock to protect itself. That is why a thin laptop can be fast for 30 seconds and then slow down on a long video export.</li>
          </ul>`
      },
      {
        heading: 'Comparing processors fairly',
        html: `
          <p>Because clock speed, IPC, core count, cache and cooling all matter, the honest way to compare processors is a <b>benchmark</b>: run the same work and time it.</p>
          <ul>
            <li><b>Single-core scores</b> show how snappy everyday tasks feel (opening apps, web pages, most games).</li>
            <li><b>Multi-core scores</b> show how fast large parallel jobs go (video export, compiling code, 3D rendering).</li>
            <li><b>Sustained</b> tests (run for 10 minutes) reveal throttling that a 30-second test hides.</li>
          </ul>
          <p>Popular benchmarks include Geekbench, Cinebench and real-world tests such as exporting a video. A newer generation of the same brand is usually faster per clock than an older one, so the model number matters more than the gigahertz.</p>`
      }
    ],
    mistakes: [
      'Comparing CPUs only by gigahertz: IPC differs a lot between designs and generations.',
      'Expecting the boost clock all the time: it is for bursts, while there is power and cooling headroom.',
      'Judging a thin laptop by a short benchmark: sustained work may throttle.',
      'Thinking more power always means more speed: the last few hundred MHz cost a lot of watts.'
    ],
    recap: [
      'The clock sets the beat; 1 GHz is a billion ticks a second.',
      'Performance = IPC × clock speed (× cores for parallel work). CPU time = instructions ÷ (IPC × clock).',
      'Base clock is sustainable; boost clock is for bursts while cool.',
      'Power grows with voltage squared and frequency; the power wall ended the clock-speed race around 2005.',
      'TDP guides cooling; a hot chip throttles. Compare processors with single-core, multi-core and sustained benchmarks.'
    ],
    exercises: [
      {
        id: 'clk-est',
        kind: 'estimate',
        title: 'How long will it take?',
        instructions: '<p>A program runs 36 billion instructions on a core at 3 GHz with an average IPC of 4. How many <b>seconds</b> does it take?</p>',
        answer: 3,
        range: [3, 3],
        unit: 's',
        steps: 'Per second the core does 4 × 3 billion = 12 billion instructions. 36 billion ÷ 12 billion = <b>3 seconds</b>.',
        hint: 'Instructions per second = IPC × clock.'
      },
      {
        id: 'clk-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Which core is faster?',
        instructions: '<p>Core A runs at 5.0 GHz with an IPC of 3. Core B runs at 3.8 GHz with an IPC of 5. Both run the same single-threaded program. Which finishes first?</p>',
        options: [
          { text: 'Core A, because 5.0 GHz is higher', why: 'A does 15 billion instructions a second; B does 19 billion.' },
          { text: 'Core B', why: 'Yes: 3.8 × 5 = 19 billion instructions per second, against 5.0 × 3 = 15 billion.' },
          { text: 'They tie', why: 'Multiply clock by IPC for each.' },
          { text: 'You cannot tell without the core count', why: 'For a single-threaded program, only one core is used.' }
        ],
        answer: 1,
        hint: 'Multiply clock speed by IPC.'
      },
      {
        id: 'clk-code',
        title: 'CPU time and speed-up',
        instructions: `<p>Write <code>cpuTime(instructions, ipc, ghz)</code> returning seconds, and <code>speedup(oldCpu, newCpu)</code> where each CPU is <code>{ ipc, ghz }</code>. The speed-up is how many times faster the new one runs the same program (old time ÷ new time).</p>`,
        starter: `function cpuTime(instructions, ipc, ghz) {
}

function speedup(oldCpu, newCpu) {
}

console.log(cpuTime(36e9, 4, 3), speedup({ ipc: 2, ghz: 4 }, { ipc: 6, ghz: 3.2 }));`,
        solution: `function cpuTime(instructions, ipc, ghz) {
  return instructions / (ipc * ghz * 1e9);
}

function speedup(oldCpu, newCpu) {
  const n = 1e9;   // any program size gives the same ratio
  return cpuTime(n, oldCpu.ipc, oldCpu.ghz) / cpuTime(n, newCpu.ipc, newCpu.ghz);
}

console.log(cpuTime(36e9, 4, 3), speedup({ ipc: 2, ghz: 4 }, { ipc: 6, ghz: 3.2 }));`,
        tests: `
          test('36 billion at IPC 4, 3 GHz', () => assert(Math.abs(cpuTime(36e9, 4, 3) - 3) < 1e-9));
          test('1 billion at IPC 1, 1 GHz is 1 s', () => assert(Math.abs(cpuTime(1e9, 1, 1) - 1) < 1e-9));
          test('speed-up 2.4×', () => assert(Math.abs(speedup({ ipc: 2, ghz: 4 }, { ipc: 6, ghz: 3.2 }) - 2.4) < 1e-9));
          test('same CPU is 1×', () => assert(Math.abs(speedup({ ipc: 3, ghz: 3 }, { ipc: 3, ghz: 3 }) - 1) < 1e-9));
        `,
        hint: 'Seconds = instructions ÷ (IPC × GHz × 1e9). Speed-up = old time ÷ new time, which equals (new IPC × new GHz) ÷ (old IPC × old GHz).'
      }
    ],
    quiz: [
      { q: 'A 4 GHz clock ticks how often?', options: ['Every 4 seconds', 'Every 0.25 nanoseconds', 'Every 4 milliseconds', '4 times a second'], answer: 1, explain: '1 ÷ 4 billion seconds.' },
      { q: 'IPC stands for…', options: ['Internet protocol connection', 'Instructions per cycle', 'Integrated power controller', 'Input processing cost'], answer: 1, explain: 'How much work each tick does.' },
      { q: 'Why did clock speeds stop rising around 2005?', options: ['Software could not use them', 'The power and heat became too great to remove', 'Clocks cannot go above 4 GHz by law', 'RAM was too slow'], answer: 1, explain: 'The power wall.' },
      { q: 'A boost clock is…', options: ['The speed held forever on all cores', 'A higher speed used in bursts while there is power and cooling headroom', 'An overclock that voids the warranty', 'The speed of the RAM'], answer: 1, explain: 'Base is sustainable; boost is opportunistic.' },
      { q: 'Thermal throttling means…', options: ['The fan stops', 'The CPU lowers its speed when it gets too hot', 'The CPU turns off cores forever', 'The battery charges slower'], answer: 1, explain: 'It protects the chip.' },
      { q: 'Which benchmark best predicts video-export time on a laptop?', options: ['A sustained multi-core test', 'A 10-second single-core test', 'The clock speed on the box', 'The TDP'], answer: 0, explain: 'Export is long and parallel.' }
    ],
    project: {
      id: 'clk-project',
      kind: 'decision',
      title: 'Advise three friends on a CPU',
      instructions: `<p>Three friends ask which processor to look for. Use clock, IPC, cores, boost, TDP and throttling from this lesson to advise each one. You do not need brand names; describe what to look for and why.</p>
        <ul>
          <li><b>Amara</b> writes essays, browses and video-calls. She wants a light laptop with all-day battery.</li>
          <li><b>Ben</b> edits 4K video for an hour at a time.</li>
          <li><b>Chen</b> plays fast competitive games on a desktop.</li>
        </ul>`,
      prompts: [
        { label: 'Amara: what matters, and what can she ignore?', rows: 3 },
        { label: 'Ben: what matters for long exports?', rows: 3 },
        { label: 'Chen: what matters for games?', rows: 3 },
        { label: 'One warning you would give all three about reading spec sheets', rows: 2 }
      ],
      checklist: [
        'Amara: a low-TDP, efficient chip (good battery and quiet), single-core speed for snappiness; many cores or high boost are not needed.',
        'Ben: many cores and good sustained (multi-core) performance; strong cooling so it does not throttle; a thicker laptop or desktop.',
        'Chen: high single-core speed (IPC × boost clock) matters most; a decent core count is enough; good cooling to hold the boost.',
        'Warns that gigahertz alone cannot compare chips (IPC and generation differ), and to look at benchmarks, including sustained ones.'
      ],
      model: `<p><b>Amara:</b> almost any modern chip is fast enough for writing and browsing. Look for an efficient, low-power chip (around 15 W or a phone-style ARM laptop chip): long battery life, little heat, often no fan. Good single-core speed keeps it snappy. She can ignore high core counts and big boost numbers.</p>
        <p><b>Ben:</b> video export is long and uses every core, so he needs many cores and strong <i>sustained</i> multi-core performance. Cooling matters as much as the chip: a thin laptop may start fast and then throttle. Check 10-minute benchmarks, or choose a thicker laptop or a desktop. (A good GPU with video encoders also helps; Chapter 5.)</p>
        <p><b>Chen:</b> most games lean on one or a few fast threads, so single-core performance (IPC times boost clock) matters most; 6 to 8 good cores are plenty. A decent cooler keeps the boost clock up. The graphics card matters even more for games.</p>
        <p><b>For all three:</b> do not compare by gigahertz alone. A newer chip at 3.5 GHz can beat an older one at 5 GHz because its IPC is higher. Compare real benchmarks for the kind of work you do, and for laptops check how long the speed lasts.</p>`,
      hint: 'Match each person\'s workload: light and bursty, long and parallel, or few fast threads. Then think about cooling.'
    }
  });
})();
