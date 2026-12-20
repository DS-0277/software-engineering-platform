(function () {
  window.LESSONS.push({
    id: 'why-computers-slow-down',
    title: 'Why Computers Feel Slow',
    summary: 'What "slow" really means: the four main resources (CPU, memory, storage and network, plus the GPU), the bottleneck that limits everything else, the huge gaps between their speeds, and why you should measure before you fix anything.',
    sections: [
      {
        heading: 'Slow at what?',
        html: `
          <p>"My computer is slow" can mean very different things: it takes ages to start, one app freezes, the whole system stutters, web pages crawl, or games drop frames. Each has a different cause, so the first job is to be specific.</p>
          <ul>
            <li><b>Latency</b>: how long one thing takes (opening an app, loading a page).</li>
            <li><b>Throughput</b>: how much gets done per second (copying files, exporting a video).</li>
            <li><b>Responsiveness</b>: whether the system reacts quickly to clicks and keys, even while busy.</li>
          </ul>`
      },
      {
        heading: 'The resources a task needs',
        html: `
          <table class="tbl">
            <tr><th>Resource</th><th>When it runs out</th></tr>
            <tr><td><b>CPU</b> (Chapter 4)</td><td>Fans spin up; one core at 100% for a single-threaded task; everything waits its turn.</td></tr>
            <tr><td><b>Memory</b> (Chapter 6)</td><td>The OS swaps to disk; switching apps becomes sluggish; "memory pressure" turns yellow or red.</td></tr>
            <tr><td><b>Storage</b> (Chapter 7)</td><td>Disk activity at 100%; slow start-up on an old hard drive; a nearly full SSD slows down.</td></tr>
            <tr><td><b>Network</b> (Chapter 15)</td><td>Pages and downloads crawl; video calls freeze; local apps are fine.</td></tr>
            <tr><td><b>GPU</b> (Chapter 5)</td><td>Games and video editing stutter; many high-resolution screens.</td></tr>
          </table>
          <p>Heat counts too: a hot CPU <b>throttles</b> (slows itself down) to protect itself, so dusty fans or a laptop on a duvet can halve performance.</p>`
      },
      {
        heading: 'The bottleneck',
        html: `
          <p>A task is only as fast as its <b>slowest step</b>, like traffic narrowing to one lane. If a photo export spends 8 seconds reading files and 2 seconds processing them, a CPU twice as fast saves just 1 second; an SSD that reads 10 times faster saves over 7.</p>
          <p>This is the idea behind <b>Amdahl\'s law</b>: speeding up one part only helps in proportion to how much of the time that part takes. So find the biggest part first.</p>`
      },
      {
        heading: 'How far apart the speeds are',
        html: `
          <p>Scaled up so one CPU cycle takes one second, roughly:</p>
          <table class="tbl">
            <tr><th>Action</th><th>Real time</th><th>If a cycle were 1 second</th></tr>
            <tr><td>CPU cycle</td><td>0.3 ns</td><td>1 second</td></tr>
            <tr><td>Read from L1 cache</td><td>1 ns</td><td>3 seconds</td></tr>
            <tr><td>Read from RAM</td><td>100 ns</td><td>6 minutes</td></tr>
            <tr><td>Read from an SSD</td><td>50 µs</td><td>2 days</td></tr>
            <tr><td>Read from a hard drive</td><td>5 ms</td><td>6 months</td></tr>
            <tr><td>Round trip across the internet</td><td>100 ms</td><td>11 years</td></tr>
          </table>
          <p>This is why swapping to disk feels so painful, why an SSD is the best upgrade for an old laptop, and why web apps try hard to avoid extra round trips.</p>`
      },
      {
        heading: 'Measure, don\'t guess',
        html: `
          <p>People are bad at guessing where time goes. Before buying RAM or reinstalling, <b>look</b>: Task Manager or Activity Monitor (next lesson) shows which resource is maxed out and which program is using it. Then:</p>
          <ol>
            <li>Measure how slow it is now (a stopwatch is fine).</li>
            <li>Find the busiest resource and the program behind it.</li>
            <li>Change <b>one</b> thing.</li>
            <li>Measure again. Keep the change only if it helped.</li>
          </ol>`
      }
    ],
    mistakes: [
      'Saying "it\'s slow" without saying what is slow or when.',
      'Buying a faster CPU when the disk or network is the bottleneck.',
      'Ignoring heat: a throttling CPU looks like a slow one.',
      'Changing several things at once and not knowing which helped.',
      'Skipping the "measure again" step.'
    ],
    recap: [
      'Be specific: latency, throughput or responsiveness, and for which task.',
      'Tasks need CPU, memory, storage, network and sometimes GPU.',
      'The slowest step (bottleneck) limits the whole task.',
      'Speeds differ enormously: cache, RAM, SSD, hard drive, network.',
      'Measure, change one thing, measure again.'
    ],
    exercises: [
      {
        id: 'perf-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Find the bottleneck',
        instructions: '<p>Which resource is most likely the bottleneck?</p>',
        buckets: ['CPU', 'Memory', 'Storage', 'Network'],
        items: [
          { text: 'Exporting a video: one program at 100% CPU on all cores', bucket: 'CPU', why: 'Pure computation.' },
          { text: '40 browser tabs open; switching apps takes seconds and the disk light flickers', bucket: 'Memory', why: 'RAM full, so the OS is swapping.' },
          { text: 'An old laptop with a hard drive takes 4 minutes to start', bucket: 'Storage', why: 'Hard drives are slow at many small reads.' },
          { text: 'Web pages are slow, but local apps are snappy', bucket: 'Network', why: 'Only internet tasks suffer.' },
          { text: 'Video call freezes when someone else starts a big download', bucket: 'Network', why: 'Shared bandwidth.' },
          { text: 'Copying 50,000 tiny files to a USB stick crawls', bucket: 'Storage', why: 'Lots of small writes.' }
        ],
        hint: 'Which part is working hardest, and which tasks are affected?'
      },
      {
        id: 'perf-est',
        kind: 'estimate',
        title: 'Is the upgrade worth it?',
        instructions: '<p>Opening a big project takes 20 seconds: 15 s reading from disk and 5 s processing. You replace the hard drive with an SSD that reads 10 times faster. Roughly how many seconds does it take now?</p>',
        answer: 6.5,
        range: [6, 7],
        unit: 'seconds',
        steps: ['Disk part: 15 ÷ 10 = 1.5 s.', 'Processing is unchanged: 5 s.', 'Total ≈ 6.5 s, about 3 times faster overall.'],
        hint: 'Only the disk part gets faster.'
      },
      {
        id: 'perf-code',
        title: 'Amdahl\'s law',
        instructions: `<p>A task is made of parts <code>{ name, seconds }</code>. Write <code>speedUp(parts, name, factor)</code> returning the new total time when the named part becomes <code>factor</code> times faster, rounded to 2 decimals. Then write <code>bestUpgrade(parts, factor)</code> returning the name of the part whose speed-up would save the most time.</p>`,
        starter: `function speedUp(parts, name, factor) {
}

function bestUpgrade(parts, factor) {
}

const task = [{ name: 'disk', seconds: 15 }, { name: 'cpu', seconds: 5 }];
console.log(speedUp(task, 'disk', 10), bestUpgrade(task, 2));`,
        solution: `function speedUp(parts, name, factor) {
  let total = 0;
  for (const p of parts) total += p.name === name ? p.seconds / factor : p.seconds;
  return Math.round(total * 100) / 100;
}

function bestUpgrade(parts, factor) {
  let best = null, bestTime = Infinity;
  for (const p of parts) {
    const t = speedUp(parts, p.name, factor);
    if (t < bestTime) { bestTime = t; best = p.name; }
  }
  return best;
}

const task = [{ name: 'disk', seconds: 15 }, { name: 'cpu', seconds: 5 }];
console.log(speedUp(task, 'disk', 10), bestUpgrade(task, 2));`,
        tests: `
          const t = [{ name: 'disk', seconds: 15 }, { name: 'cpu', seconds: 5 }];
          test('ssd', () => assertEqual(speedUp(t, 'disk', 10), 6.5));
          test('cpu', () => assertEqual(speedUp(t, 'cpu', 2), 17.5));
          test('best', () => assertEqual(bestUpgrade(t, 2), 'disk'));
          test('net', () => assertEqual(bestUpgrade([{ name: 'net', seconds: 9 }, { name: 'cpu', seconds: 1 }, { name: 'disk', seconds: 2 }], 3), 'net'));
          test('unknown part', () => assertEqual(speedUp(t, 'gpu', 4), 20));
        `,
        hint: 'Divide only the named part; the best upgrade is the biggest part.'
      }
    ],
    quiz: [
      { q: 'A bottleneck is…', options: ['The fastest part of a system', 'The slowest step, which limits the whole task', 'A type of cable', 'A virus'], answer: 1, explain: 'Speed up the bottleneck first.' },
      { q: 'Roughly how much slower is a RAM read than an L1 cache read?', options: ['The same', 'About 100 times', 'A million times', '2 times'], answer: 1, explain: 'About 1 ns vs 100 ns.' },
      { q: 'Web pages are slow but local apps are fast. The likely bottleneck is…', options: ['CPU', 'Network', 'GPU', 'Keyboard'], answer: 1, explain: 'Only internet tasks are affected.' },
      { q: 'Why might a laptop get slower when hot?', options: ['Heat speeds up electrons', 'The CPU throttles to protect itself', 'RAM melts', 'It does not'], answer: 1, explain: 'Clean vents, use a hard surface.' },
      { q: 'What should you do after changing one setting to speed things up?', options: ['Change five more', 'Measure again to see if it helped', 'Reinstall the OS', 'Nothing'], answer: 1, explain: 'Keep only changes that help.' }
    ],
    project: {
      id: 'perf-project',
      kind: 'decision',
      title: 'Diagnose three slow computers',
      instructions: '<p>For each, name the likely bottleneck, how you would confirm it, and the cheapest fix.<br>1. A 2015 laptop with a hard drive and 4 GB RAM takes 5 minutes to start and freezes when Chrome and Zoom run together.<br>2. A new gaming PC stutters in one game but only after 20 minutes.<br>3. A family PC is fine at 9 am but web browsing crawls every evening.</p>',
      prompts: [
        { label: 'Laptop', rows: 3 },
        { label: 'Gaming PC', rows: 3 },
        { label: 'Family PC', rows: 3 }
      ],
      checklist: [
        'Laptop: storage and memory; confirm with disk and memory graphs; SSD (and RAM if possible)',
        'Gaming PC: heat and throttling; check temperatures; clean or improve airflow',
        'Family PC: network congestion in the evening; speed test at different times; contact ISP or schedule big downloads',
        'Each answer says how to confirm before buying anything'
      ],
      model: '<p><b>Laptop:</b> hard drive and only 4 GB RAM. Activity Monitor or Task Manager will show disk at 100% at start-up and high memory pressure with both apps. Fit an SSD first (biggest gain), then 8 GB RAM if the laptop allows it.</p><p><b>Gaming PC:</b> stuttering after a while points to heat. Watch CPU/GPU temperatures and clock speed; if they climb and clocks drop, clean dust filters, check fans and airflow.</p><p><b>Family PC:</b> time-dependent web slowness points to the network (others streaming, ISP congestion). Run speed tests morning and evening, check what else uses the connection, try a wired connection.</p>',
      hint: 'What changes over time or between tasks tells you the bottleneck.'
    }
  });
})();
