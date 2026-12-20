(function () {
  window.LESSONS.push({
    id: 'scheduling',
    title: 'Scheduling: Sharing the CPU',
    summary: 'How a few cores run hundreds of programs: time slices and the timer interrupt, context switches and what they cost, scheduling goals (responsiveness, throughput, fairness), first-come-first-served, shortest-job-first and round robin, priorities and nice values, multicore scheduling with performance and efficiency cores, and real-time scheduling.',
    sections: [
      {
        heading: 'Taking turns very fast',
        html: `
          <p>A laptop may have 8 cores and 400 processes. Most are waiting (lesson 2), but there are often more <b>ready</b> threads than cores. The <b>scheduler</b>, part of the kernel, decides which thread runs on which core, and for how long.</p>
          <p>It gives each thread a <b>time slice</b> (a quantum) of a few milliseconds. A hardware <b>timer interrupt</b> fires regularly; when a thread\'s slice is used up, the kernel pauses it and picks another. Switching hundreds of times a second makes everything seem to run at once, the same trick as frames making a film move.</p>
          <p>A thread also gives up the CPU early whenever it has to wait (for a file, the network or a key press), which is most of the time for most apps.</p>`
      },
      {
        heading: 'Context switches',
        html: `
          <p>Swapping one thread for another is a <b>context switch</b>. The kernel:</p>
          <ol>
            <li>saves the running thread\'s registers and program counter into its record,</li>
            <li>chooses the next thread,</li>
            <li>loads that thread\'s registers (and, if it is in another process, switches page tables),</li>
            <li>jumps back into it exactly where it left off.</li>
          </ol>
          <p>A switch takes a few microseconds, plus a hidden cost: the new thread finds the CPU caches full of the old thread\'s data (Chapter 4), so it runs slowly for a while. That is why slices are not made tiny: too short wastes time switching; too long makes the computer feel sluggish.</p>`
      },
      {
        heading: 'Scheduling strategies',
        html: `
          <table class="tbl">
            <tr><th>Strategy</th><th>How it picks</th><th>Good</th><th>Bad</th></tr>
            <tr><td><b>First come, first served</b></td><td>In arrival order, each runs to the end</td><td>Simple, few switches</td><td>A long job makes everyone wait (the "convoy effect")</td></tr>
            <tr><td><b>Shortest job first</b></td><td>The job that needs least time next</td><td>Lowest average waiting time</td><td>Needs to know lengths; long jobs may starve</td></tr>
            <tr><td><b>Round robin</b></td><td>Everyone gets one slice in turn, then goes to the back of the queue</td><td>Fair and responsive</td><td>More switches; long jobs finish later</td></tr>
            <tr><td><b>Priority</b></td><td>Higher priority first (often with round robin inside each level)</td><td>Important work stays smooth</td><td>Low priority can starve unless it is boosted over time</td></tr>
          </table>
          <p>Real schedulers combine ideas. Linux\'s scheduler tracks how much CPU each thread has had and runs the one that has had least, weighted by priority. Windows and macOS boost the app you are using (the foreground window) so it responds quickly.</p>`,
        examples: [
          {
            code: `// Round robin with a 2 ms slice: three jobs that need 5, 2 and 3 ms
const jobs = [['A', 5], ['B', 2], ['C', 3]];
const queue = jobs.map(([n, t]) => ({ n, left: t }));
let time = 0, timeline = '';
while (queue.length) {
  const j = queue.shift();
  const run = Math.min(2, j.left);
  timeline += j.n.repeat(run); time += run; j.left -= run;
  if (j.left > 0) queue.push(j); else console.log(j.n, 'finishes at', time, 'ms');
}
console.log('Timeline:', timeline);`
          }
        ]
      },
      {
        heading: 'Priorities and multicore',
        html: `
          <p>You can nudge the scheduler. On Linux and macOS a <b>nice</b> value from −20 (greedy) to 19 (very nice to others) sets priority; <code>nice -n 19 command</code> runs a big job without slowing your desktop. Windows Task Manager lets you set a process\'s priority (Details → right-click).</p>
          <p>With several cores, the scheduler also chooses <b>where</b> to run. It tries to keep a thread on the same core (its caches are warm there) and spreads work out to balance load. On chips with <b>performance and efficiency cores</b> (Apple Silicon, Intel 12th generation and later, phones), it puts background work on efficiency cores to save power and the app you are using on performance cores.</p>`
      },
      {
        heading: 'Real-time scheduling',
        html: `
          <p>For most computers, "fast on average" is enough. Some systems need guarantees: an airbag controller, a car\'s braking system, a pacemaker, or audio that must never skip. A <b>real-time OS</b> (RTOS) promises that a task will run within a deadline every time. It uses strict priorities, avoids anything with unpredictable timing, and keeps critical tasks short.</p>
          <p>Desktop systems borrow the idea for audio and video threads, which get special high priority so music does not stutter when the computer is busy.</p>`
      }
    ],
    mistakes: [
      'Thinking programs really run at the same time on one core: they take very fast turns.',
      'Setting a program to "real-time" priority on Windows: it can starve the system and freeze the mouse.',
      'Assuming more threads always means faster: past the number of cores, they just take turns (and switch more).',
      'Forgetting that a thread waiting for I/O gives up the CPU, so most apps use far less than a full slice.'
    ],
    recap: [
      'The scheduler shares cores between ready threads using time slices and a timer interrupt.',
      'A context switch saves one thread\'s registers and loads another\'s; caches make it costlier.',
      'FCFS is simple, SJF minimises waiting, round robin is fair and responsive, priority favours important work.',
      'Nice values and priorities adjust scheduling; P-cores and E-cores add placement choices.',
      'Real-time systems guarantee deadlines rather than good averages.'
    ],
    exercises: [
      {
        id: 'sched-est',
        kind: 'estimate',
        title: 'Switching overhead',
        instructions: '<p>A core switches threads every 4 ms, and each switch (including refilling caches) costs about 20 µs. What <b>percentage</b> of the core\'s time goes on switching?</p>',
        answer: 0.5,
        range: [0.45, 0.55],
        unit: '%',
        steps: '20 µs ÷ 4,000 µs = 0.005 = <b>0.5%</b>. With 0.1 ms slices it would be 20%, which is why slices stay in the milliseconds.',
        hint: 'Switch cost ÷ slice length, both in microseconds.'
      },
      {
        id: 'sched-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'The convoy effect',
        instructions: '<p>A video export (60 s of CPU work) arrives just before three tiny jobs of 10 ms each. With first-come-first-served, what happens?</p>',
        options: [
          { text: 'The tiny jobs each wait a full minute, so the computer feels frozen', why: 'One long job at the front holds up everything behind it.' },
          { text: 'The tiny jobs run first automatically', why: 'Only shortest-job-first or round robin would let them.' },
          { text: 'All four run at the same speed in parallel on one core', why: 'One core runs one thread at a time.' },
          { text: 'The export is cancelled', why: 'Schedulers do not cancel jobs.' }
        ],
        answer: 0,
        hint: 'FCFS never interrupts the job that is running.'
      },
      {
        id: 'sched-code',
        title: 'Round robin',
        instructions: `<p>Write <code>roundRobin(jobs, slice)</code>. <code>jobs</code> is a list of <code>[name, timeNeeded]</code>, all arriving at time 0, in queue order. Run each for up to <code>slice</code>, then move it to the back if it is not finished. Ignore switching cost. Return <code>{ order, finish }</code>: <code>order</code> is a string of the names in the order they were given slices (one letter per slice), and <code>finish</code> maps each name to its finish time.</p>`,
        starter: `function roundRobin(jobs, slice) {
}

console.log(roundRobin([['A', 5], ['B', 2], ['C', 3]], 2));`,
        solution: `function roundRobin(jobs, slice) {
  const queue = jobs.map(([name, t]) => ({ name, left: t }));
  let time = 0, order = '';
  const finish = {};
  while (queue.length) {
    const j = queue.shift();
    const run = Math.min(slice, j.left);
    order += j.name; time += run; j.left -= run;
    if (j.left > 0) queue.push(j); else finish[j.name] = time;
  }
  return { order, finish };
}

console.log(roundRobin([['A', 5], ['B', 2], ['C', 3]], 2));`,
        tests: `
          test('three jobs', () => assertEqual(JSON.stringify(roundRobin([['A', 5], ['B', 2], ['C', 3]], 2)), JSON.stringify({ order: 'ABCACA', finish: { B: 4, C: 9, A: 10 } })));
          test('big slice = FCFS', () => assertEqual(roundRobin([['A', 5], ['B', 2]], 100).order, 'AB'));
          test('slice of 1', () => assertEqual(roundRobin([['A', 2], ['B', 2]], 1).order, 'ABAB'));
        `,
        hint: 'Use an array as a queue: shift from the front, push to the back.'
      }
    ],
    quiz: [
      { q: 'What makes the kernel take the CPU back from a running thread?', options: ['The user', 'A timer interrupt at the end of its time slice', 'The keyboard', 'The thread always gives it back'], answer: 1, explain: 'Pre-emptive multitasking.' },
      { q: 'A context switch saves and restores…', options: ['Files', 'Registers and the program counter', 'The screen', 'The hard disk'], answer: 1, explain: 'So the thread can continue later.' },
      { q: 'Which strategy gives the lowest average waiting time if job lengths are known?', options: ['First come, first served', 'Shortest job first', 'Random', 'Longest job first'], answer: 1, explain: 'Short jobs stop waiting behind long ones.' },
      { q: 'Round robin is good for…', options: ['Fairness and responsiveness', 'Fewest context switches', 'Guaranteeing deadlines', 'Long batch jobs'], answer: 0, explain: 'Everyone gets a turn.' },
      { q: 'A nice value of 19 on Linux means…', options: ['Highest priority', 'Lowest priority (nice to others)', 'Real-time', 'Paused'], answer: 1, explain: '−20 is the greediest.' },
      { q: 'A real-time OS is designed to…', options: ['Be fastest on average', 'Meet deadlines every time', 'Show the time', 'Run only one app'], answer: 1, explain: 'Brakes, airbags, pacemakers.' }
    ],
    project: {
      id: 'sched-project',
      title: 'Compare schedulers',
      instructions: `<p>Jobs all arrive at time 0. Write <code>fcfs(jobs)</code>, <code>sjf(jobs)</code> (shortest first; ties keep their original order) and <code>rr(jobs, slice)</code>. Each returns <code>{ avgWait, avgTurnaround }</code>, both rounded to one decimal. <b>Turnaround</b> = finish time; <b>waiting</b> = turnaround − time needed. Then write <code>best(jobs, slice)</code> returning the name (<code>'fcfs'</code>, <code>'sjf'</code> or <code>'rr'</code>) with the lowest average waiting time (first one wins on a tie).</p>`,
      starter: `function fcfs(jobs) {
}

function sjf(jobs) {
}

function rr(jobs, slice) {
}

function best(jobs, slice) {
}

const jobs = [['export', 24], ['email', 3], ['save', 3]];
console.log(fcfs(jobs), sjf(jobs), rr(jobs, 4), best(jobs, 4));`,
      solution: `function stats(jobs, finish) {
  const n = jobs.length;
  const turn = jobs.reduce((a, [name]) => a + finish[name], 0) / n;
  const wait = jobs.reduce((a, [name, t]) => a + finish[name] - t, 0) / n;
  return { avgWait: Math.round(wait * 10) / 10, avgTurnaround: Math.round(turn * 10) / 10 };
}

function runInOrder(order) {
  let time = 0; const finish = {};
  for (const [name, t] of order) { time += t; finish[name] = time; }
  return finish;
}

function fcfs(jobs) { return stats(jobs, runInOrder(jobs)); }

function sjf(jobs) {
  const order = jobs.map((j, i) => [j, i]).sort((a, b) => a[0][1] - b[0][1] || a[1] - b[1]).map((x) => x[0]);
  return stats(jobs, runInOrder(order));
}

function rr(jobs, slice) {
  const queue = jobs.map(([name, t]) => ({ name, left: t }));
  let time = 0; const finish = {};
  while (queue.length) {
    const j = queue.shift(), run = Math.min(slice, j.left);
    time += run; j.left -= run;
    if (j.left > 0) queue.push(j); else finish[j.name] = time;
  }
  return stats(jobs, finish);
}

function best(jobs, slice) {
  const r = { fcfs: fcfs(jobs), sjf: sjf(jobs), rr: rr(jobs, slice) };
  return Object.keys(r).reduce((a, b) => (r[b].avgWait < r[a].avgWait ? b : a));
}

const jobs = [['export', 24], ['email', 3], ['save', 3]];
console.log(fcfs(jobs), sjf(jobs), rr(jobs, 4), best(jobs, 4));`,
      tests: `
        const jobs = [['export', 24], ['email', 3], ['save', 3]];
        test('FCFS convoy', () => assertEqual(JSON.stringify(fcfs(jobs)), JSON.stringify({ avgWait: 17, avgTurnaround: 27 })));
        test('SJF', () => assertEqual(JSON.stringify(sjf(jobs)), JSON.stringify({ avgWait: 3, avgTurnaround: 13 })));
        test('RR', () => assertEqual(JSON.stringify(rr(jobs, 4)), JSON.stringify({ avgWait: 5.7, avgTurnaround: 15.7 })));
        test('best', () => assertEqual(best(jobs, 4), 'sjf'));
      `,
      hint: 'Write one helper that turns finish times into the two averages, and one that runs jobs in a given order.'
    }
  });
})();
