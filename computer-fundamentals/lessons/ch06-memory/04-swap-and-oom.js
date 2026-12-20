(function () {
  window.LESSONS.push({
    id: 'swap-and-oom',
    title: 'Swap, Compression and Running Out of Memory',
    summary: 'What happens when RAM fills up: the file cache giving way, memory compression, swap files and page files, choosing what to evict, thrashing, the out-of-memory killer, how to read Task Manager and Activity Monitor (memory pressure, swap used, committed memory), and how much RAM you actually need.',
    sections: [
      {
        heading: 'When RAM fills up',
        html: `
          <p>Open enough apps and tabs and RAM fills. The operating system does not simply refuse; it frees space in steps, cheapest first:</p>
          <ol>
            <li><b>Drop the file cache.</b> Spare RAM was holding copies of recently used files (lesson 2). Those can simply be thrown away and re-read later.</li>
            <li><b>Compress memory.</b> macOS, Windows and many Linux and Android systems squeeze rarely used pages, often to half their size or less, and keep them in RAM. Compressing costs a little CPU but is far faster than storage.</li>
            <li><b>Swap out.</b> Move rarely used pages to a file or partition on storage: the <b>swap file</b> (macOS, Linux), the <b>page file</b> <code>pagefile.sys</code> (Windows) or a swap partition (Linux).</li>
            <li><b>Kill something.</b> If all else fails, close or terminate processes.</li>
          </ol>`
      },
      {
        heading: 'Choosing what to evict',
        html: `
          <p>The OS wants to move out pages that will not be needed soon. It cannot see the future, so it uses the past: pages not used for a long time are likely to stay unused. CPUs set an <b>accessed</b> bit in the page table whenever a page is touched, and the OS periodically checks and clears these bits to approximate "least recently used" (LRU) cheaply.</p>
          <p>Pages that came from files and were not changed (an app's code) can be dropped without writing them anywhere; they can be re-read from the original file. Pages a program has written to (its data) must be written to swap first: these are called <b>dirty</b> pages.</p>`
      },
      {
        heading: 'Thrashing',
        html: `
          <p>Swap is great for pages that really are idle: an app you have not touched in an hour. It becomes a disaster when the programs you are actively using need more memory than exists. Then every page brought in pushes out another page that is needed a moment later. The computer spends its time moving pages back and forth and almost none doing work. This is called <b>thrashing</b>.</p>
          <p>Signs: everything becomes extremely slow, the mouse stutters, the disk is constantly busy, and the CPU is mostly idle (waiting). The only fixes are to use less memory at once (close apps or tabs) or add RAM. On an SSD thrashing is less painful than on a hard disk, but constant swapping still slows the machine and wears the flash (Chapter 7).</p>`
      },
      {
        heading: 'Out of memory',
        html: `
          <p>When RAM and swap are both exhausted, something has to give:</p>
          <ul>
            <li><b>Linux</b> runs the <b>OOM killer</b> (out-of-memory killer), which picks a process, usually the one using the most memory, and terminates it.</li>
            <li><b>macOS</b> shows a "Your system has run out of application memory" window and asks you to force-quit apps.</li>
            <li><b>Windows</b> warns that the computer is low on memory, and an allocation in a program may fail, often crashing it.</li>
            <li><b>Phones</b> (iOS and Android) silently close background apps all the time. That is why an app you left an hour ago sometimes restarts from scratch.</li>
          </ul>
          <p>Programs can run out of their own limits too: a browser tab, a container or a Node.js process can be given a memory cap and is stopped when it reaches it.</p>`
      },
      {
        heading: 'Reading memory monitors',
        html: `
          <ul>
            <li><b>Windows Task Manager</b> (Performance → Memory): "In use", "Compressed", "Cached", and "Committed" (memory promised to programs, which can exceed RAM thanks to the page file).</li>
            <li><b>macOS Activity Monitor</b> (Memory tab): the <b>Memory Pressure</b> graph is the key one. Green means fine, even if "used" looks high; yellow means compressing; red means heavy swapping. Also shows "Swap Used" and "Compressed".</li>
            <li><b>Linux</b>: <code>free -h</code> shows used, free, cache ("buff/cache") and swap; the "available" column is what really matters. <code>top</code> or <code>htop</code> list processes by memory.</li>
          </ul>
          <p>"Used memory is high" is not a problem on its own: the OS deliberately fills spare RAM with cache. The warning signs are growing swap use, high memory pressure and a busy disk while you work.</p>
          <p>As a rough guide for a new computer: 8 GB is the minimum for light use, 16 GB is comfortable for most people, and 32 GB or more is for heavy video, many virtual machines, big code projects or local AI models.</p>`
      }
    ],
    mistakes: [
      'Panicking at high "used" memory: cache fills spare RAM on purpose; check pressure and swap instead.',
      'Thinking swap is a substitute for RAM: it helps with idle pages but thrashes under active load.',
      'Thinking a phone app crashed when it restarts: the OS closed it in the background to free memory.',
      'Disabling the page file or swap to "speed things up": it can cause crashes when memory runs out.'
    ],
    recap: [
      'When RAM fills, the OS drops file cache, compresses pages, swaps to storage and, last, kills processes.',
      'The OS approximates least-recently-used with accessed bits; dirty pages must be written to swap.',
      'Thrashing: the active working set does not fit in RAM, so pages constantly move back and forth.',
      'Linux has the OOM killer; macOS asks you to quit apps; phones close background apps.',
      'Watch memory pressure, compressed memory and swap used, not just "used".'
    ],
    exercises: [
      {
        id: 'swap-order',
        kind: 'scenario',
        type: 'order',
        title: 'Freeing memory, cheapest first',
        instructions: '<p>RAM is full. Put the steps the OS takes in order, from cheapest to most drastic.</p>',
        items: ['Drop copies of files kept in the file cache', 'Compress rarely used pages in RAM', 'Write rarely used pages to the swap file', 'Close or kill a process'],
        hint: 'Throw away what can be re-read, squeeze, move, and only then kill.'
      },
      {
        id: 'swap-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Is this Mac short of memory?',
        instructions: '<p>Activity Monitor on a 16 GB Mac shows 15.2 GB "Memory Used", 0 bytes "Swap Used" and a green Memory Pressure graph. What do you conclude?</p>',
        options: [
          { text: 'It urgently needs more RAM', why: 'Green pressure and no swap mean it is coping well.' },
          { text: 'It is fine: macOS is using spare RAM for caches, and nothing is being swapped', why: 'Yes. High "used" is normal; pressure and swap tell the real story.' },
          { text: 'An app has a memory leak', why: 'Nothing here suggests that.' },
          { text: 'The swap file is broken', why: 'Zero swap simply means none was needed.' }
        ],
        answer: 1,
        hint: 'Which two numbers matter most?'
      },
      {
        id: 'swap-code',
        title: 'LRU eviction',
        instructions: `<p>Simulate RAM with <code>frames</code> slots. Write <code>simulate(accesses, frames)</code>: for each page number in <code>accesses</code>, if it is in RAM it is a hit (and becomes the most recently used); otherwise it is a page fault: load it, evicting the <b>least recently used</b> page if RAM is full. Return <code>{ faults, evicted }</code>, where <code>evicted</code> lists evicted pages in order.</p>`,
        starter: `function simulate(accesses, frames) {
}

console.log(simulate([1, 2, 3, 1, 4, 2, 5], 3));`,
        solution: `function simulate(accesses, frames) {
  const ram = [];                     // most recently used at the end
  const evicted = [];
  let faults = 0;
  for (const p of accesses) {
    const i = ram.indexOf(p);
    if (i >= 0) { ram.splice(i, 1); ram.push(p); continue; }
    faults++;
    if (ram.length === frames) evicted.push(ram.shift());
    ram.push(p);
  }
  return { faults, evicted };
}

console.log(simulate([1, 2, 3, 1, 4, 2, 5], 3));`,
        tests: `
          test('faults', () => assertEqual(simulate([1, 2, 3, 1, 4, 2, 5], 3).faults, 6));
          test('evicted in order', () => assertEqual(simulate([1, 2, 3, 1, 4, 2, 5], 3).evicted.join(), '2,3,1'));
          test('everything fits', () => assertEqual(simulate([1, 2, 1, 2, 1, 2], 2).faults, 2));
          test('thrashing: working set one too big', () => assertEqual(simulate([1, 2, 3, 1, 2, 3, 1, 2, 3], 2).faults, 9));
        `,
        hint: 'Keep an array with the most recently used page at the end. On a hit, move it to the end; on a fault with full RAM, shift() the front.'
      }
    ],
    quiz: [
      { q: 'Windows\' swap space is called…', options: ['The page file (pagefile.sys)', 'The registry', 'The recycle bin', 'The BIOS'], answer: 0, explain: 'macOS and Linux call it swap.' },
      { q: 'Memory compression…', options: ['Squeezes rarely used pages and keeps them in RAM', 'Deletes files', 'Makes RAM sticks smaller', 'Is the same as swap'], answer: 0, explain: 'Faster than swapping to storage.' },
      { q: 'Thrashing means…', options: ['Pages are constantly swapped in and out because active work does not fit in RAM', 'The fan is loud', 'The CPU is overclocked', 'Files are being deleted'], answer: 0, explain: 'Close apps or add RAM.' },
      { q: 'On Linux, when RAM and swap run out…', options: ['The OOM killer terminates a process', 'The disk is formatted', 'The CPU slows to 1 MHz', 'Nothing happens'], answer: 0, explain: 'Usually the biggest memory user.' },
      { q: 'On a Mac, the best single sign of too little RAM is…', options: ['Yellow or red Memory Pressure and growing swap', 'High "Memory Used"', 'A full desktop', 'A slow internet connection'], answer: 0, explain: '"Used" includes caches.' },
      { q: 'A dirty page is…', options: ['A page that was changed and must be written to swap before it is evicted', 'A page with a virus', 'An empty page', 'A page of the OS'], answer: 0, explain: 'Clean pages can just be dropped.' }
    ],
    project: {
      id: 'swap-project',
      title: 'A memory pressure simulator',
      instructions: `<p>Write <code>pressure(ramGB, apps)</code>. Each app is <code>{ name, gb, active }</code>. Fill RAM as follows and return <code>{ inRam, compressed, swapped, level }</code> (lists of names, plus a level):</p>
        <ol>
          <li>Active apps go in RAM first, then inactive apps, in the given order, while they fit.</li>
          <li>Inactive apps that do not fit are <b>compressed</b> to half their size and kept in RAM, if that fits.</li>
          <li>Anything else (active or not) is <b>swapped</b>.</li>
        </ol>
        <p><code>level</code> is <code>'green'</code> if nothing is compressed or swapped, <code>'yellow'</code> if something is compressed but only inactive apps (or nothing) are swapped, and <code>'red'</code> if any <b>active</b> app is swapped (thrashing).</p>`,
      starter: `function pressure(ramGB, apps) {
}

console.log(pressure(8, [{ name: 'browser', gb: 4, active: true }, { name: 'chat', gb: 1, active: false }, { name: 'editor', gb: 2, active: true }, { name: 'music', gb: 2, active: false }]));`,
      solution: `function pressure(ramGB, apps) {
  let free = ramGB;
  const inRam = [], compressed = [], swapped = [];
  const ordered = [...apps.filter((a) => a.active), ...apps.filter((a) => !a.active)];
  const later = [];
  for (const a of ordered) {
    if (a.gb <= free) { inRam.push(a.name); free -= a.gb; } else later.push(a);
  }
  let activeSwapped = false;
  for (const a of later) {
    if (!a.active && a.gb / 2 <= free) { compressed.push(a.name); free -= a.gb / 2; }
    else { swapped.push(a.name); if (a.active) activeSwapped = true; }
  }
  const level = activeSwapped ? 'red' : compressed.length || swapped.length ? 'yellow' : 'green';
  return { inRam, compressed, swapped, level };
}

console.log(pressure(8, [{ name: 'browser', gb: 4, active: true }, { name: 'chat', gb: 1, active: false }, { name: 'editor', gb: 2, active: true }, { name: 'music', gb: 2, active: false }]));`,
      tests: `
        const apps = [{ name: 'browser', gb: 4, active: true }, { name: 'chat', gb: 1, active: false }, { name: 'editor', gb: 2, active: true }, { name: 'music', gb: 2, active: false }];
        test('music is compressed', () => { const r = pressure(8, apps); assertEqual(r.inRam.join(), 'browser,editor,chat'); assertEqual(r.compressed.join(), 'music'); assertEqual(r.swapped.join(), ''); assertEqual(r.level, 'yellow'); });
        test('plenty of RAM', () => assertEqual(pressure(16, apps).level, 'green'));
        test('idle app swapped is still yellow', () => { const r = pressure(7.5, apps); assertEqual(r.swapped.join(), 'music'); assertEqual(r.level, 'yellow'); });
        test('active app swapped', () => { const r = pressure(5, apps); assertEqual(r.swapped.includes('editor'), true); assertEqual(r.level, 'red'); });
      `,
      hint: 'Order active apps first. Put what fits in RAM; then for the rest try compressing inactive ones to half size; everything left is swapped.'
    }
  });
})();
