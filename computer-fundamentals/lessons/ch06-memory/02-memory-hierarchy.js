(function () {
  window.LESSONS.push({
    id: 'memory-hierarchy',
    title: 'The Memory Hierarchy',
    summary: 'Why computers use a ladder of memories instead of one: the trade-off between speed, size, cost and volatility, every level from registers to cloud storage with typical numbers, how data moves up and down the ladder, and what the hierarchy means for the speed of everyday apps.',
    sections: [
      {
        heading: 'Fast, big, cheap: pick two',
        html: `
          <p>The ideal memory would be as fast as a register, as large as a hard drive, as cheap as tape and would keep data with the power off. No technology does all four. Faster memory needs more transistors per bit, sits closer to the core and costs far more per byte.</p>
          <p>So computers stack several kinds of memory into a <b>hierarchy</b>: a tiny amount of very fast memory at the top, and progressively larger, slower and cheaper memory below. Thanks to locality (Chapter 4), most accesses hit the fast top levels, so the whole system feels almost as fast as the top and almost as big as the bottom.</p>`
      },
      {
        heading: 'The levels',
        html: `
          <table class="tbl">
            <tr><th>Level</th><th>Typical size</th><th>Time to reach</th><th>Rough cost per GB</th><th>Keeps data without power?</th></tr>
            <tr><td>Registers</td><td>~1 KB per core</td><td>&lt; 0.3 ns</td><td>(part of the CPU)</td><td>No</td></tr>
            <tr><td>L1 / L2 / L3 cache (SRAM)</td><td>KB to ~100 MB</td><td>1 to 20 ns</td><td>(part of the CPU)</td><td>No</td></tr>
            <tr><td>RAM (DRAM)</td><td>8 to 128 GB</td><td>~80 to 100 ns</td><td>a few dollars</td><td>No</td></tr>
            <tr><td>NVMe SSD (flash)</td><td>0.5 to 4 TB</td><td>~20 to 100 µs</td><td>a few cents to ~10 cents</td><td>Yes</td></tr>
            <tr><td>Hard disk</td><td>2 to 24 TB</td><td>~5 to 10 ms</td><td>~1 to 3 cents</td><td>Yes</td></tr>
            <tr><td>Network and cloud storage</td><td>unlimited</td><td>10 to 100+ ms</td><td>pay per month</td><td>Yes</td></tr>
          </table>
          <p>From top to bottom the time grows by about <b>a hundred million times</b>. If reading a register took one second, reading from a hard disk would take about a year.</p>`
      },
      {
        heading: 'Moving data up and down',
        html: `
          <p>Data moves between levels automatically, at different layers:</p>
          <ul>
            <li><b>Hardware</b> moves data between RAM and the caches, in 64-byte lines.</li>
            <li>The <b>operating system</b> moves data between storage and RAM, in pages of 4 or 16 KB: loading programs, caching recently used files, and swapping (lessons 3 and 4).</li>
            <li><b>Applications</b> decide what to keep in RAM and what to fetch from disk or the network: a browser caches images, a game streams the next level, a photo app makes small previews.</li>
          </ul>
          <p>Each level acts as a <b>cache</b> for the level below it. The operating system even uses spare RAM to cache files you have opened recently, which is why a second launch of an app is usually faster than the first, and why "free" RAM is often reported as "cached".</p>`
      },
      {
        heading: 'What it means for everyday speed',
        html: `
          <ul>
            <li><b>Opening an app</b> is mostly copying it from SSD to RAM. An SSD instead of a hard disk makes that ten or more times faster.</li>
            <li><b>Switching between apps</b> is instant while they all fit in RAM, and slow once some have been pushed out to storage.</li>
            <li><b>Heavy calculations</b> are fastest when their working data fits in the CPU cache.</li>
            <li><b>Web apps</b> feel slow when they wait for the network, the bottom of the ladder, so they cache aggressively (Chapter 14).</li>
          </ul>
          <p>When a computer "feels slow", the question to ask is: which level is it waiting on?</p>`
      }
    ],
    mistakes: [
      'Thinking more of the slow level can replace the fast level: a huge SSD cannot make up for too little RAM.',
      'Treating "free" RAM as wasted: the OS uses spare RAM to cache files, and gives it back when needed.',
      'Forgetting that each level is a cache for the one below it.',
      'Underestimating the gaps: a disk is millions of times slower than a cache.'
    ],
    recap: [
      'No memory is fast, big, cheap and persistent at once, so computers use a hierarchy.',
      'Registers, caches, RAM, SSD, HDD and cloud: each level is bigger, slower and cheaper per byte than the one above.',
      'Only storage levels keep data without power.',
      'Hardware moves cache lines; the OS moves pages; apps manage their own caches.',
      'To diagnose slowness, ask which level the computer is waiting on.'
    ],
    exercises: [
      {
        id: 'hier-order',
        kind: 'scenario',
        type: 'order',
        title: 'Fastest to slowest',
        instructions: '<p>Put these in order from fastest to slowest to reach.</p>',
        items: ['A CPU register', 'The L1 cache', 'RAM', 'An NVMe SSD', 'A hard disk', 'A file on a cloud server'],
        hint: 'Inside the core first, the internet last.'
      },
      {
        id: 'hier-est',
        kind: 'estimate',
        title: 'How many times slower?',
        instructions: '<p>RAM answers in about 100 ns. An NVMe SSD answers a random read in about 50 µs. How many times slower is the SSD?</p>',
        answer: 500,
        range: [450, 550],
        unit: '×',
        steps: '50 µs = 50,000 ns. 50,000 ÷ 100 = <b>500 times</b>.',
        hint: 'Convert microseconds to nanoseconds first (× 1000).'
      },
      {
        id: 'hier-code',
        title: 'Average access time across levels',
        instructions: `<p>Each level is <code>{ name, ns, hitRate }</code>, from the top. An access tries the first level; if it misses (probability 1 − hitRate) it continues to the next, paying that level's time too. The last level always hits. Write <code>averageNs(levels)</code> returning the average access time.</p>
          <p>Example: L1 1 ns 90%, RAM 100 ns. Average = 1 + 0.1 × 100 = 11 ns.</p>`,
        starter: `function averageNs(levels) {
}

console.log(averageNs([{ name: 'L1', ns: 1, hitRate: 0.9 }, { name: 'RAM', ns: 100, hitRate: 1 }]));`,
        solution: `function averageNs(levels) {
  let total = 0, reach = 1;            // reach: probability we get this far
  for (const lv of levels) {
    total += reach * lv.ns;
    reach *= 1 - lv.hitRate;
  }
  return total;
}

console.log(averageNs([{ name: 'L1', ns: 1, hitRate: 0.9 }, { name: 'RAM', ns: 100, hitRate: 1 }]));`,
        tests: `
          test('two levels', () => assert(Math.abs(averageNs([{ name: 'L1', ns: 1, hitRate: 0.9 }, { name: 'RAM', ns: 100, hitRate: 1 }]) - 11) < 1e-9));
          test('three levels', () => assert(Math.abs(averageNs([{ name: 'L1', ns: 1, hitRate: 0.9 }, { name: 'L3', ns: 10, hitRate: 0.8 }, { name: 'RAM', ns: 100, hitRate: 1 }]) - 4) < 1e-9));
          test('perfect cache', () => assertEqual(averageNs([{ name: 'L1', ns: 1, hitRate: 1 }, { name: 'RAM', ns: 100, hitRate: 1 }]), 1));
        `,
        hint: 'Keep a running "probability of reaching this level", starting at 1 and multiplying by the miss rate after each level.'
      }
    ],
    quiz: [
      { q: 'Why do computers use a memory hierarchy?', options: ['No single memory is fast, large, cheap and persistent at once', 'To use more electricity', 'Because RAM is slow', 'To make computers heavier'], answer: 0, explain: 'Each level trades one property for another.' },
      { q: 'Which levels keep data without power?', options: ['Registers and cache', 'RAM', 'SSD, hard disk and cloud storage', 'All of them'], answer: 2, explain: 'Everything above storage is volatile.' },
      { q: 'Who moves data between RAM and the CPU caches?', options: ['The hardware, automatically', 'The user', 'The application', 'The network'], answer: 0, explain: 'In 64-byte lines.' },
      { q: 'Why is the second launch of an app often faster?', options: ['The OS kept its files cached in spare RAM', 'The SSD got faster', 'The CPU remembers apps', 'The app shrank'], answer: 0, explain: 'RAM acts as a cache for storage.' },
      { q: 'Roughly how much slower is a hard disk than RAM?', options: ['About 2×', 'About 100,000×', 'The same', 'About 10×'], answer: 1, explain: 'About 10 ms against 100 ns.' },
      { q: 'A web app feels slow mainly because it waits on…', options: ['The network, the slowest level', 'The registers', 'The L1 cache', 'The keyboard'], answer: 0, explain: 'So web apps cache aggressively.' }
    ],
    project: {
      id: 'hier-project',
      kind: 'decision',
      title: 'Diagnose three slow computers',
      instructions: `<p>Three people describe slow computers. For each, decide which level of the memory hierarchy is the bottleneck, explain why, and suggest the fix.</p>
        <ul>
          <li><b>Dev</b>: an old laptop with 4 GB of RAM and an SSD. Fine with one app, but with a browser, chat and a spreadsheet open, switching apps takes seconds and the disk light flickers.</li>
          <li><b>Eli</b>: an old desktop with 16 GB of RAM and a spinning hard disk. Booting and opening apps take ages; once open, they run fine.</li>
          <li><b>Fay</b>: a modern laptop. A cloud-based photo editor is slow to open each picture, but edits are instant once it has loaded.</li>
        </ul>`,
      prompts: [
        { label: 'Dev: bottleneck and fix', rows: 3 },
        { label: 'Eli: bottleneck and fix', rows: 3 },
        { label: 'Fay: bottleneck and fix', rows: 3 }
      ],
      checklist: [
        'Dev: too little RAM; apps are pushed out to storage (swap) and must be read back; fix with more RAM or fewer open apps.',
        'Eli: the hard disk is the bottleneck when loading from storage; fix with an SSD.',
        'Fay: the network/cloud is the bottleneck; fix with a faster connection, local caching or offline files, or a local app.',
        'Uses the hierarchy idea: each case waits on a lower, slower level.'
      ],
      model: `<p><b>Dev:</b> the bottleneck is <b>RAM</b>. Three apps do not fit in 4 GB, so the OS pushes the inactive ones out to the SSD (swap, lesson 4) and reads them back on every switch: the flickering disk light. More RAM (8 to 16 GB) is the real fix; closing apps or browser tabs helps in the meantime.</p>
        <p><b>Eli:</b> the bottleneck is <b>storage</b>. Booting and launching are mostly reading files from disk into RAM, and a hard disk is hundreds of times slower than an SSD for the many small random reads involved. Once everything is in RAM, it is fine. Fix: clone the system onto an SSD.</p>
        <p><b>Fay:</b> the bottleneck is the <b>network</b>, the slowest level. Each photo must travel from a cloud server before it can be shown; editing then happens in local RAM. Fixes: a faster or more stable connection, letting the app cache or keep recent photos offline, or editing local copies.</p>`,
      hint: 'Ask in each case: when is it slow, and what is it loading from at that moment?'
    }
  });
})();
