(function () {
  window.LESSONS.push({
    id: 'cores-and-threads',
    title: 'Cores, Threads and Hyper-Threading',
    summary: 'Why processors went multi-core, what a thread is, how hyper-threading (SMT) lets one core run two threads, performance and efficiency cores, Amdahl\'s law and why eight cores are not eight times faster, and which everyday jobs actually use all your cores.',
    sections: [
      {
        heading: 'From one core to many',
        html: `
          <p>When clock speeds hit the power wall, chip makers still had more transistors every year (Moore's law). Instead of making one core faster, they put <b>several cores</b> on one chip. The first mainstream dual-core PC processors arrived in 2005. Today a phone has 6 to 8 cores, a laptop 8 to 16, and a server processor can have over 100.</p>
          <p>Each core is a complete processor: its own control unit, ALU, registers and level-1 and level-2 caches. The cores share the level-3 cache, the memory controller and the path to RAM. Two cores can genuinely run two things at the same instant.</p>`
      },
      {
        heading: 'Programs, processes and threads',
        html: `
          <p>A <b>program</b> is the file on disk. When you open it, the operating system creates a <b>process</b>: the running program with its own memory. Inside a process there are one or more <b>threads</b>. A thread is one sequence of instructions being followed, with its own program counter and registers.</p>
          <ul>
            <li>A simple script has one thread.</li>
            <li>A browser has many processes (often one per tab) and dozens of threads: one draws the page, others download files, decode images, run JavaScript.</li>
            <li>A video editor splits an export into many threads, one per core, each working on part of the frames.</li>
          </ul>
          <p>The operating system's <b>scheduler</b> decides which thread runs on which core, and swaps them many times a second so that hundreds of threads can share a few cores. Chapter 10 covers this properly.</p>`
      },
      {
        heading: 'Hyper-threading (SMT)',
        html: `
          <p>Even a busy core is often partly idle: while one instruction waits for data from memory, the ALUs have nothing to do. <b>Simultaneous multithreading</b> (SMT), which Intel calls <b>Hyper-Threading</b>, lets one physical core hold <b>two threads</b> at once. It keeps two sets of registers and program counters, and fills idle units with instructions from whichever thread is ready.</p>
          <p>This is why a spec sheet says "8 cores, 16 threads", and why Task Manager shows 16 <i>logical processors</i>. But the two threads share one set of ALUs and caches, so SMT typically adds only around 15 to 30% throughput, not 100%. Two real cores beat one core with two threads.</p>
          <p>Not every chip uses SMT. Apple's M-series and most phone chips skip it, and some recent Intel laptop chips dropped it to save power and space.</p>`
      },
      {
        heading: 'Performance and efficiency cores',
        html: `
          <p>Many modern chips mix two kinds of core, an idea ARM called <b>big.LITTLE</b>:</p>
          <ul>
            <li><b>Performance cores</b> (P-cores): large, fast, power-hungry. Used for the app you are actively using.</li>
            <li><b>Efficiency cores</b> (E-cores): small, slower, but use a fraction of the power. Used for background work such as syncing mail, and for many parallel threads.</li>
          </ul>
          <p>Phones have used this for years; Apple Silicon Macs and Intel's chips since 2021 do too. The scheduler decides which thread goes where. This is how a phone can be fast when you open an app and still last all day.</p>`
      },
      {
        heading: "Amdahl's law",
        html: `
          <p>If 8 cores were always 8 times faster, everyone would buy 64-core laptops. The catch: most programs have parts that cannot be split up. <b>Amdahl's law</b> gives the best possible speed-up when a fraction <i>p</i> of the work can run in parallel on <i>n</i> cores:</p>
          <pre class="code-block">speed-up = 1 ÷ ((1 − p) + p ÷ n)</pre>
          <p>If 90% of a job is parallel, 8 cores give 1 ÷ (0.1 + 0.9 ÷ 8) ≈ 4.7 times, and even infinite cores cannot beat 1 ÷ 0.1 = 10 times. The serial 10% becomes the bottleneck. Real programs also lose time co-ordinating threads, so they do a bit worse than this.</p>`,
        examples: [
          {
            code: `function amdahl(p, n) {
  return 1 / ((1 - p) + p / n);
}

for (const n of [1, 2, 4, 8, 16, 64, 1000]) {
  console.log(String(n).padStart(4), 'cores:', amdahl(0.9, n).toFixed(2) + '× faster');
}`
          }
        ]
      },
      {
        heading: 'Which jobs use all the cores?',
        html: `
          <table class="tbl">
            <tr><th>Mostly one or a few threads</th><th>Uses every core</th></tr>
            <tr><td>Opening an app, scrolling a web page</td><td>Exporting video, rendering 3D</td></tr>
            <tr><td>Most game logic (the GPU does the heavy lifting)</td><td>Compiling a large codebase</td></tr>
            <tr><td>A spreadsheet recalculating one chain of formulas</td><td>Compressing a big folder, batch-editing photos</td></tr>
            <tr><td>Running a simple script</td><td>Running several virtual machines</td></tr>
          </table>
          <p>For a mix of everyday work, fast single cores matter most. More cores pay off when you regularly do the right-hand column, or run many things at once.</p>`
      }
    ],
    mistakes: [
      'Counting threads as cores: "8 cores, 16 threads" is 8 physical cores with SMT.',
      'Expecting n cores to be n times faster: Amdahl\'s law and co-ordination costs limit the gain.',
      'Thinking a single-threaded program speeds up with more cores: it can only use one.',
      'Thinking efficiency cores are useless: they handle background and parallel work at a fraction of the power.'
    ],
    recap: [
      'Multi-core chips arrived when clock speeds hit the power wall; each core is a full processor.',
      'A process is a running program; a thread is one sequence of instructions within it.',
      'SMT / Hyper-Threading runs two threads on one core, adding roughly 15 to 30%.',
      'P-cores are fast, E-cores are efficient; the scheduler places threads on them.',
      'Amdahl: speed-up = 1 ÷ ((1 − p) + p ÷ n); the serial part caps the gain.'
    ],
    exercises: [
      {
        id: 'core-est',
        kind: 'estimate',
        title: 'Amdahl in your head',
        instructions: '<p>A photo filter is 80% parallel. What is the best possible speed-up on <b>4 cores</b>? (Give it to one decimal place.)</p>',
        answer: 2.5,
        range: [2.4, 2.6],
        unit: '×',
        steps: '1 ÷ (0.2 + 0.8 ÷ 4) = 1 ÷ (0.2 + 0.2) = 1 ÷ 0.4 = <b>2.5×</b>.',
        hint: 'Serial part 0.2, plus parallel part 0.8 shared by 4.'
      },
      {
        id: 'core-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'More cores or faster cores?',
        instructions: '<p>For each person, which helps more?</p>',
        buckets: ['Faster single cores', 'More cores'],
        items: [
          { text: 'A 3D artist rendering animations overnight', bucket: 'More cores', why: 'Rendering splits into independent tiles.' },
          { text: 'Someone who mostly browses and writes documents', bucket: 'Faster single cores', why: 'Everyday tasks use few threads.' },
          { text: 'A developer compiling a huge codebase', bucket: 'More cores', why: 'Files compile in parallel.' },
          { text: 'A gamer playing an older game that uses one thread', bucket: 'Faster single cores', why: 'It cannot use extra cores.' },
          { text: 'A server running dozens of virtual machines', bucket: 'More cores', why: 'Each VM needs its own cores.' }
        ],
        hint: 'Can the work be split into many independent pieces?'
      },
      {
        id: 'core-code',
        title: "Amdahl's law in code",
        instructions: `<p>Write <code>amdahl(p, n)</code> for the speed-up, and <code>coresFor(p, target)</code> that returns the smallest whole number of cores reaching at least <code>target</code> speed-up, or <code>Infinity</code> if it can never be reached (the limit is <code>1 / (1 - p)</code>).</p>`,
        starter: `function amdahl(p, n) {
}

function coresFor(p, target) {
}

console.log(amdahl(0.9, 8), coresFor(0.9, 4), coresFor(0.9, 12));`,
        solution: `function amdahl(p, n) {
  return 1 / ((1 - p) + p / n);
}

function coresFor(p, target) {
  if (target >= 1 / (1 - p)) return Infinity;
  let n = 1;
  while (amdahl(p, n) < target) n++;
  return n;
}

console.log(amdahl(0.9, 8), coresFor(0.9, 4), coresFor(0.9, 12));`,
        tests: `
          test('90% on 8 cores', () => assert(Math.abs(amdahl(0.9, 8) - 4.7058823) < 1e-6));
          test('fully parallel', () => assert(Math.abs(amdahl(1, 16) - 16) < 1e-9));
          test('one core', () => assert(Math.abs(amdahl(0.5, 1) - 1) < 1e-9));
          test('4× needs 6 cores at 90%', () => assertEqual(coresFor(0.9, 4), 6));
          test('12× is impossible at 90%', () => assertEqual(coresFor(0.9, 12), Infinity));
        `,
        hint: 'For coresFor, first check the limit 1 / (1 − p), then count n upward until amdahl(p, n) reaches the target.'
      }
    ],
    quiz: [
      { q: 'A chip is sold as "6 cores, 12 threads". It has…', options: ['12 physical cores', '6 physical cores, each running 2 threads with SMT', '6 cores and 6 GPUs', '12 cores, half switched off'], answer: 1, explain: 'Threads here means hardware (logical) threads.' },
      { q: 'What is a thread?', options: ['A program file on disk', 'One sequence of instructions being followed, with its own program counter', 'A wire between cores', 'A kind of cache'], answer: 1, explain: 'A process can contain many threads.' },
      { q: 'Roughly how much does SMT usually add?', options: ['Nothing', 'About 15 to 30%', 'Exactly 100%', '300%'], answer: 1, explain: 'The two threads share one core\'s units.' },
      { q: 'Efficiency cores are for…', options: ['Background and parallel work at low power', 'Graphics only', 'Overclocking', 'Storing files'], answer: 0, explain: 'P-cores handle the demanding foreground work.' },
      { q: 'A job is 50% parallel. What is the most any number of cores can speed it up?', options: ['2×', '50×', 'Unlimited', '4×'], answer: 0, explain: '1 ÷ (1 − 0.5) = 2.' },
      { q: 'Why did chip makers move to many cores?', options: ['Single cores could not be clocked faster without too much heat', 'Cores are cheaper than caches', 'Operating systems demanded it', 'To use less silicon'], answer: 0, explain: 'The power wall.' }
    ],
    project: {
      id: 'core-project',
      title: 'Share the work between cores',
      instructions: `<p>A video export is split into chunks that take different times (in seconds). Write <code>schedule(tasks, cores)</code> that assigns each task to a core and returns <code>{ makespan, loads }</code>: <code>loads</code> is an array with the total seconds on each core, and <code>makespan</code> is the time until the last core finishes (the largest load).</p>
        <p>Use the "longest task first" rule: sort tasks from longest to shortest, and give each one to the core with the smallest load so far (the lowest-numbered core on a tie). Do not change the input array.</p>
        <p>Also write <code>speedupOf(tasks, cores)</code>: the time on one core (the sum of all tasks) divided by the makespan.</p>`,
      starter: `function schedule(tasks, cores) {
}

function speedupOf(tasks, cores) {
}

const chunks = [8, 3, 5, 7, 2, 6, 4, 1];
console.log(schedule(chunks, 4), speedupOf(chunks, 4));`,
      solution: `function schedule(tasks, cores) {
  const loads = new Array(cores).fill(0);
  const sorted = tasks.slice().sort((a, b) => b - a);
  for (const t of sorted) {
    let best = 0;
    for (let i = 1; i < cores; i++) if (loads[i] < loads[best]) best = i;
    loads[best] += t;
  }
  return { makespan: Math.max(...loads), loads };
}

function speedupOf(tasks, cores) {
  const total = tasks.reduce((s, t) => s + t, 0);
  return total / schedule(tasks, cores).makespan;
}

const chunks = [8, 3, 5, 7, 2, 6, 4, 1];
console.log(schedule(chunks, 4), speedupOf(chunks, 4));`,
      tests: `
        test('even split on 4 cores', () => assertEqual(schedule([8, 3, 5, 7, 2, 6, 4, 1], 4).makespan, 9));
        test('loads add up', () => assertEqual(schedule([8, 3, 5, 7, 2, 6, 4, 1], 4).loads.reduce((a, b) => a + b, 0), 36));
        test('one core does it all', () => assertEqual(schedule([4, 4, 2], 1).makespan, 10));
        test('one big task limits everything', () => assertEqual(schedule([20, 1, 1, 1], 8).makespan, 20));
        test('input not changed', () => { const a = [1, 5, 3]; schedule(a, 2); assertEqual(a.join(), '1,5,3'); });
        test('speed-up', () => assert(Math.abs(speedupOf([8, 3, 5, 7, 2, 6, 4, 1], 4) - 4) < 1e-9));
        test('tie goes to the lowest core', () => assertEqual(schedule([3, 3], 3).loads.join(), '3,3,0'));
      `,
      hint: 'Copy and sort descending with slice().sort((a, b) => b - a). For each task, find the index of the smallest load, add the task there. Makespan is Math.max(...loads).'
    }
  });
})();
