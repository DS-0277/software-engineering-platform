(function () {
  window.LESSONS.push({
    id: 'cpu-cache',
    title: 'CPU Cache: L1, L2 and L3',
    summary: 'Why the CPU keeps copies of memory right next to its cores: the memory wall, the L1, L2 and L3 levels with their sizes and speeds, hits and misses, locality and 64-byte cache lines, how a cache finds data using tag, index and offset, and how to write code that is friendly to the cache.',
    sections: [
      {
        heading: 'The memory wall',
        html: `
          <p>A core at 4 GHz can start a new instruction every quarter of a nanosecond. A trip to RAM takes around 80 to 100 nanoseconds: that is <b>300 to 400 cycles</b> of doing nothing. Over the decades CPUs got faster much more quickly than RAM did, a gap called the <b>memory wall</b>.</p>
          <p>The fix is a <b>cache</b>: a small amount of very fast memory (the SRAM from Chapter 3) inside the processor, holding copies of the data the CPU is using right now. If the data is in the cache, the CPU gets it in a few cycles instead of hundreds.</p>`
      },
      {
        heading: 'Levels: L1, L2 and L3',
        html: `
          <p>Fast memory is expensive and takes space, so caches come in levels, each bigger and slower than the last. Typical figures for a modern desktop or laptop chip:</p>
          <table class="tbl">
            <tr><th>Level</th><th>Typical size</th><th>Time to reach</th><th>Shared?</th></tr>
            <tr><td>Registers</td><td>a few hundred bytes</td><td>under 1 cycle</td><td>per core</td></tr>
            <tr><td><b>L1</b></td><td>32 to 192 KB (split into instruction and data)</td><td>about 1 ns (4 to 5 cycles)</td><td>per core</td></tr>
            <tr><td><b>L2</b></td><td>1 to 4 MB</td><td>about 3 to 5 ns</td><td>per core, or per cluster of cores</td></tr>
            <tr><td><b>L3</b></td><td>8 to 100+ MB</td><td>about 10 to 20 ns</td><td>shared by all cores</td></tr>
            <tr><td>RAM</td><td>8 to 128 GB</td><td>about 80 to 100 ns</td><td>whole system</td></tr>
          </table>
          <p>The CPU checks L1 first, then L2, then L3, then RAM. Each miss falls through to the next level. Some chips sold for gaming advertise a huge L3 (for example AMD's "3D V-Cache", which stacks extra cache on top of the die) because games touch a lot of data.</p>`
      },
      {
        heading: 'Hits, misses and locality',
        html: `
          <p>A <b>hit</b> means the data was in the cache; a <b>miss</b> means it had to be fetched from further away. Well-behaved programs hit L1 well over 90% of the time. That works because of <b>locality</b>:</p>
          <ul>
            <li><b>Temporal locality:</b> data used now is likely to be used again soon (a loop counter, a running total).</li>
            <li><b>Spatial locality:</b> data next to it is likely to be used soon (the next element of an array).</li>
          </ul>
          <p>To exploit spatial locality, caches never fetch a single byte. They fetch a whole <b>cache line</b>, usually <b>64 bytes</b>. Read <code>array[0]</code> and <code>array[1]</code> to <code>array[15]</code> (4-byte numbers) arrive with it for free.</p>
          <p>A useful measure is the <b>average memory access time</b>:</p>
          <pre class="code-block">average time = hit time + miss rate × miss penalty</pre>
          <p>With a 1 ns hit, a 5% miss rate and a 100 ns trip to RAM, the average is 1 + 0.05 × 100 = 6 ns. Halve the miss rate and it drops to 3.5 ns.</p>`
      },
      {
        heading: 'How a cache finds data',
        html: `
          <p>A cache must answer "do I have address X?" in a cycle or two, so it cannot search every line. Instead the address is split into three parts:</p>
          <pre class="code-block">| tag | index | offset |</pre>
          <ul>
            <li><b>Offset</b>: which byte inside the 64-byte line (the lowest 6 bits).</li>
            <li><b>Index</b>: which slot (set) of the cache the line must live in.</li>
            <li><b>Tag</b>: the remaining high bits, stored with the line to check it is the right one.</li>
          </ul>
          <p>In a <b>direct-mapped</b> cache each address can live in exactly one slot, so two busy addresses with the same index keep throwing each other out (a <i>conflict miss</i>). Real caches are <b>set-associative</b>: each set holds 8 or 12 lines, and when a set is full the least recently used line is evicted.</p>
          <p>With several cores each holding copies, a <b>coherence</b> protocol makes sure that when one core writes to a line, other cores' stale copies are invalidated.</p>`,
        examples: [
          {
            code: `// A cache with 64-byte lines and 64 sets: offset = 6 bits, index = 6 bits
function split(addr) {
  return { tag: addr >> 12, index: (addr >> 6) & 63, offset: addr & 63 };
}
for (const a of [0x1000, 0x1004, 0x1040, 0x2000]) {
  console.log('0x' + a.toString(16), split(a));
}
// 0x1000 and 0x1004 share a line; 0x2000 has the same index as 0x1000 but a different tag`
          }
        ]
      },
      {
        heading: 'Cache-friendly code',
        html: `
          <p>You rarely control the cache directly, but the way data is laid out decides how well it works:</p>
          <ul>
            <li><b>Walk arrays in order.</b> A grid stored row by row is fast to read row by row and slow column by column, because each step down a column lands on a new cache line.</li>
            <li><b>Keep data together.</b> An array of numbers is contiguous; a linked list scatters its nodes around memory, so each step may miss.</li>
            <li><b>Keep the working set small.</b> If the data a loop touches fits in L2 or L3, it runs many times faster than if it spills to RAM.</li>
          </ul>
          <p>The same program can run 5 to 10 times faster just by changing the order of two loops. This is a classic leaky abstraction: the code looks identical, but the hardware underneath shows through.</p>`
      }
    ],
    mistakes: [
      'Thinking the cache is part of RAM: it is SRAM inside the processor.',
      'Thinking the CPU reads one byte at a time: it fetches whole 64-byte cache lines.',
      'Assuming code that does the same work runs at the same speed: access order changes the miss rate.',
      'Thinking bigger cache is always the same speed: each level trades size for time.'
    ],
    recap: [
      'RAM is hundreds of cycles away; caches keep copies of busy data next to the cores.',
      'L1 (per core, about 1 ns), L2 (a few ns), L3 (shared, 10 to 20 ns), then RAM.',
      'Caches work because of temporal and spatial locality, and fetch 64-byte lines.',
      'Average access time = hit time + miss rate × miss penalty.',
      'Addresses split into tag, index and offset; set-associative caches evict the least recently used line.'
    ],
    exercises: [
      {
        id: 'cache-est',
        kind: 'estimate',
        title: 'Average memory access time',
        instructions: '<p>The L1 cache answers in 1 ns. 4% of accesses miss and go to RAM, which takes 100 ns. What is the average access time in <b>nanoseconds</b>?</p>',
        answer: 5,
        range: [5, 5],
        unit: 'ns',
        steps: '1 + 0.04 × 100 = 1 + 4 = <b>5 ns</b>.',
        hint: 'Hit time + miss rate × miss penalty.'
      },
      {
        id: 'cache-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Which loop is faster?',
        instructions: `<p>A 4000 × 4000 grid of numbers is stored row by row. Which loop adds them up fastest?</p>
          <pre class="code-block">// A
for (let r = 0; r &lt; N; r++) for (let c = 0; c &lt; N; c++) sum += grid[r * N + c];
// B
for (let c = 0; c &lt; N; c++) for (let r = 0; r &lt; N; r++) sum += grid[r * N + c];</pre>`,
        options: [
          { text: 'A', why: 'Yes: it walks memory in order, so every 64-byte line is fully used before moving on.' },
          { text: 'B', why: 'B jumps 4000 numbers ahead on every step, landing on a new cache line each time.' },
          { text: 'They take the same time: same number of additions', why: 'The additions are the same, but the cache misses are not.' }
        ],
        answer: 0,
        hint: 'Which one reads neighbouring memory one after another?'
      },
      {
        id: 'cache-code',
        title: 'Tag, index and offset',
        instructions: `<p>Write <code>splitAddress(addr, lineBytes, sets)</code> returning <code>{ tag, index, offset }</code>. <code>lineBytes</code> and <code>sets</code> are powers of two. offset = addr mod lineBytes; index = (addr ÷ lineBytes, rounded down) mod sets; tag = addr ÷ (lineBytes × sets), rounded down.</p>`,
        starter: `function splitAddress(addr, lineBytes, sets) {
}

console.log(splitAddress(0x1234, 64, 64));`,
        solution: `function splitAddress(addr, lineBytes, sets) {
  const line = Math.floor(addr / lineBytes);
  return {
    tag: Math.floor(line / sets),
    index: line % sets,
    offset: addr % lineBytes
  };
}

console.log(splitAddress(0x1234, 64, 64));`,
        tests: `
          test('0x1234 with 64-byte lines, 64 sets', () => { const r = splitAddress(0x1234, 64, 64); assertEqual(r.offset, 52); assertEqual(r.index, 8); assertEqual(r.tag, 1); });
          test('address 0', () => assertEqual(JSON.stringify(splitAddress(0, 64, 64)), JSON.stringify({ tag: 0, index: 0, offset: 0 })));
          test('same line, different offsets', () => { const a = splitAddress(1000, 64, 16), b = splitAddress(1001, 64, 16); assertEqual(a.index, b.index); assertEqual(a.tag, b.tag); });
          test('conflict: same index, different tag', () => { const a = splitAddress(0, 32, 8), b = splitAddress(256, 32, 8); assertEqual(a.index, b.index); assert(a.tag !== b.tag); });
        `,
        hint: 'Work out the line number first: Math.floor(addr / lineBytes).'
      }
    ],
    quiz: [
      { q: 'Why do CPUs have caches?', options: ['RAM is hundreds of cycles away', 'To store files', 'To cool the chip', 'To hold the operating system permanently'], answer: 0, explain: 'The memory wall.' },
      { q: 'Which cache level is usually shared by all cores?', options: ['L1', 'L2', 'L3', 'Registers'], answer: 2, explain: 'L1 and usually L2 are per core.' },
      { q: 'A cache line is typically…', options: ['1 byte', '64 bytes', '4 KB', '1 MB'], answer: 1, explain: 'The cache moves data in whole lines.' },
      { q: 'Spatial locality means…', options: ['Data used now will be used again soon', 'Data near what is used now will likely be used soon', 'Data is stored near the CPU', 'Caches are physically small'], answer: 1, explain: 'That is why whole lines are fetched.' },
      { q: 'Hit time 2 ns, miss rate 10%, miss penalty 80 ns. Average?', options: ['8 ns', '10 ns', '82 ns', '18 ns'], answer: 1, explain: '2 + 0.1 × 80 = 10.' },
      { q: 'Why is walking a linked list often slower than an array?', options: ['Lists have more elements', 'List nodes are scattered in memory, so each step can miss the cache', 'Arrays use the GPU', 'Lists cannot be cached'], answer: 1, explain: 'Arrays are contiguous.' }
    ],
    project: {
      id: 'cache-project',
      title: 'Simulate a cache',
      instructions: `<p>Write <code>makeCache(sets, ways, lineBytes)</code> returning an object with:</p>
        <ul>
          <li><code>access(addr)</code>: returns <code>'hit'</code> or <code>'miss'</code>. On a miss the line is loaded into its set; if the set already holds <code>ways</code> lines, evict the <b>least recently used</b> one. A hit also counts as a use.</li>
          <li><code>stats()</code>: returns <code>{ hits, misses, hitRate }</code> (hitRate between 0 and 1, 0 if no accesses).</li>
        </ul>
        <p>With <code>ways = 1</code> it is direct-mapped. Tip: keep each set as an array of tags, most recently used last.</p>`,
      starter: `function makeCache(sets, ways, lineBytes) {
}

const c = makeCache(4, 1, 16);
console.log([0, 4, 16, 0, 64, 0].map((a) => c.access(a)), c.stats());`,
      solution: `function makeCache(sets, ways, lineBytes) {
  const store = Array.from({ length: sets }, () => []);
  let hits = 0, misses = 0;
  return {
    access(addr) {
      const line = Math.floor(addr / lineBytes);
      const set = store[line % sets], tag = Math.floor(line / sets);
      const at = set.indexOf(tag);
      if (at >= 0) {
        set.splice(at, 1);
        set.push(tag);          // most recently used goes last
        hits++;
        return 'hit';
      }
      if (set.length === ways) set.shift();   // evict least recently used
      set.push(tag);
      misses++;
      return 'miss';
    },
    stats() {
      const n = hits + misses;
      return { hits, misses, hitRate: n ? hits / n : 0 };
    }
  };
}

const c = makeCache(4, 1, 16);
console.log([0, 4, 16, 0, 64, 0].map((a) => c.access(a)), c.stats());`,
      tests: `
        test('direct-mapped pattern', () => { const c = makeCache(4, 1, 16); assertEqual([0, 4, 16, 0, 64, 0].map((a) => c.access(a)).join(' '), 'miss hit miss hit miss miss'); });
        test('stats', () => { const c = makeCache(4, 1, 16); [0, 4, 16, 0, 64, 0].forEach((a) => c.access(a)); const s = c.stats(); assertEqual(s.hits, 2); assertEqual(s.misses, 4); assert(Math.abs(s.hitRate - 1 / 3) < 1e-9); });
        test('2-way avoids the conflict', () => { const c = makeCache(4, 2, 16); assertEqual([0, 64, 0, 64].map((a) => c.access(a)).join(' '), 'miss miss hit hit'); });
        test('LRU eviction', () => { const c = makeCache(1, 2, 16); c.access(0); c.access(16); c.access(0); c.access(32); assertEqual(c.access(0), 'hit'); assertEqual(c.access(16), 'miss'); });
        test('sequential walk hits 15 of 16', () => { const c = makeCache(64, 4, 64); for (let a = 0; a < 4096; a += 4) c.access(a); assert(Math.abs(c.stats().hitRate - 15 / 16) < 1e-9); });
        test('empty stats', () => assertEqual(makeCache(2, 2, 16).stats().hitRate, 0));
      `,
      hint: 'line = Math.floor(addr / lineBytes); set = store[line % sets]; tag = Math.floor(line / sets). On a hit, move the tag to the end. On a miss, shift() the oldest out if the set is full, then push.'
    }
  });
})();
