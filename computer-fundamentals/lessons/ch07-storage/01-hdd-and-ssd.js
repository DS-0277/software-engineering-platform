(function () {
  window.LESSONS.push({
    id: 'hdd-and-ssd',
    title: 'Hard Drives and SSDs',
    summary: 'Where files live when the power is off: how a hard disk stores bits magnetically on spinning platters (and why it is slow to seek), how a solid-state drive stores them in flash chips with no moving parts, SATA versus NVMe, the shapes drives come in (3.5", 2.5", M.2), and how to choose.',
    sections: [
      {
        heading: 'Storage versus memory',
        html: `
          <p>RAM forgets everything when the power goes off. <b>Storage</b> is <b>non-volatile</b>: it keeps your files, apps and the operating system itself for years without power. The price is speed: even the fastest SSD is hundreds of times slower than RAM to reach, which is why the computer copies what you are using into RAM (Chapter 6).</p>
          <p>Two technologies dominate: the <b>hard disk drive</b> (HDD), with spinning magnetic platters, and the <b>solid-state drive</b> (SSD), built from flash memory chips.</p>`
      },
      {
        heading: 'How a hard disk works',
        html: `
          <p>Inside a hard disk are one or more <b>platters</b>: glass or aluminium discs coated with a magnetic layer, spinning at 5,400 or 7,200 revolutions per minute (some server drives 10,000 or 15,000). Each bit is a tiny region magnetised one way or the other.</p>
          <p>A <b>read/write head</b> on the end of an <b>actuator arm</b> floats a few nanometres above the surface on a cushion of air. To read a file, the drive must:</p>
          <ol>
            <li><b>Seek</b>: swing the arm to the right circular <b>track</b> (several milliseconds).</li>
            <li><b>Wait for rotation</b>: wait for the right <b>sector</b> to spin under the head (on average half a turn: 4.2 ms at 7,200 rpm).</li>
            <li><b>Transfer</b>: read the data as it passes (fast, 150 to 250 MB/s for long runs).</li>
          </ol>
          <p>That makes hard disks good at reading big files from start to end, and very slow at jumping around between many small files: around 100 to 200 random reads per second. Being mechanical, they are also fragile when dropped while running, noisy and power-hungry. Their strength is price: they are still the cheapest way to store many terabytes.</p>`
      },
      {
        heading: 'How an SSD works',
        html: `
          <p>An SSD has no moving parts. It stores bits as electric charge trapped in billions of <b>flash memory</b> cells (next lesson), spread across several <b>NAND flash</b> chips. A <b>controller</b> chip, essentially a small computer with its own processor and often its own DRAM cache, spreads reads and writes across all the chips in parallel and manages the flash's quirks.</p>
          <p>Because nothing has to move, any piece of data can be reached in tens of microseconds: around <b>100 times faster</b> than a hard disk for random access, which is what makes a computer with an SSD boot in seconds and open apps instantly. SSDs are also silent, shock-resistant and use little power.</p>`
      },
      {
        heading: 'SATA, NVMe and shapes',
        html: `
          <table class="tbl">
            <tr><th>Interface</th><th>Typical maximum</th><th>Notes</th></tr>
            <tr><td><b>SATA</b></td><td>~550 MB/s</td><td>The older connection designed for hard disks; used by 2.5" SATA SSDs and all hard disks.</td></tr>
            <tr><td><b>NVMe</b> over PCIe 3.0 ×4</td><td>~3.5 GB/s</td><td>NVMe is a protocol designed for flash, talking directly over PCIe lanes (Chapter 8).</td></tr>
            <tr><td>NVMe over PCIe 4.0 ×4</td><td>~7 GB/s</td><td>Common in current computers and the PlayStation 5.</td></tr>
            <tr><td>NVMe over PCIe 5.0 ×4</td><td>~14 GB/s</td><td>The newest desktop drives.</td></tr>
          </table>
          <p>Common shapes (<b>form factors</b>): <b>3.5"</b> desktop hard disks; <b>2.5"</b> laptop hard disks and SATA SSDs; and <b>M.2</b>, a stick about 22 mm wide and usually 80 mm long ("2280") that plugs straight into the motherboard. An M.2 drive can be either SATA or NVMe, so check which one your slot supports. Many thin laptops and all Apple Silicon Macs solder the flash onto the board.</p>`
      },
      {
        heading: 'Choosing a drive',
        html: `
          <ul>
            <li><b>The drive your OS and apps run from</b>: always an SSD, ideally NVMe. It is the single biggest speed upgrade for an old computer.</li>
            <li><b>Large media libraries, backups, home servers</b>: hard disks still win on cost per terabyte.</li>
            <li><b>Carrying files around</b>: an external SSD over USB or Thunderbolt is fast and survives knocks.</li>
          </ul>
          <p>Mind the units (Chapter 2): a "1 TB" drive holds 1,000,000,000,000 bytes, which an operating system counting in binary units shows as about 931 GB.</p>`
      }
    ],
    mistakes: [
      'Thinking storage and memory are the same: storage keeps data without power; RAM is faster but forgets.',
      'Judging hard disks only by MB/s: their weakness is random access, limited by seeking and rotation.',
      'Assuming every M.2 drive is NVMe: some are SATA, and some slots only take one kind.',
      'Moving a running laptop with a hard disk: the head can scratch the platter.'
    ],
    recap: [
      'Storage is non-volatile; HDDs and SSDs are the two main kinds.',
      'An HDD reads magnetic platters with a moving head: seek + rotation make random access slow (milliseconds).',
      'An SSD stores charge in flash chips managed by a controller: random access in microseconds, no moving parts.',
      'SATA tops out near 550 MB/s; NVMe over PCIe reaches 3.5 to 14 GB/s.',
      'Form factors: 3.5", 2.5", M.2 (SATA or NVMe), or soldered flash.'
    ],
    exercises: [
      {
        id: 'hdd-est',
        kind: 'estimate',
        title: 'Rotation delay',
        instructions: '<p>A hard disk spins at 7,200 rpm. On average the head waits half a revolution for the right sector. How many <b>milliseconds</b> is that?</p>',
        answer: 4.2,
        range: [4.1, 4.3],
        unit: 'ms',
        steps: '7,200 rpm = 120 revolutions per second, so one turn takes 1/120 s = 8.33 ms. Half a turn ≈ <b>4.2 ms</b>.',
        hint: 'Turns per second = rpm ÷ 60.'
      },
      {
        id: 'hdd-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'HDD or SSD?',
        instructions: '<p>Which kind of drive is the better choice?</p>',
        buckets: ['SSD', 'Hard disk'],
        items: [
          { text: 'The drive Windows boots from', bucket: 'SSD', why: 'Boot is thousands of small random reads.' },
          { text: '20 TB of family videos on a home server, on a budget', bucket: 'Hard disk', why: 'Cheapest per terabyte, and videos are read sequentially.' },
          { text: 'A laptop that gets carried on a bike every day', bucket: 'SSD', why: 'No moving parts to damage.' },
          { text: 'Fast loading in a modern game', bucket: 'SSD', why: 'Games stream lots of assets.' },
          { text: 'A nightly backup copy kept in a drawer', bucket: 'Hard disk', why: 'Large and cheap; speed matters little.' }
        ],
        hint: 'Speed and toughness, or cost per terabyte?'
      },
      {
        id: 'hdd-code',
        title: 'Hard disk access time',
        instructions: `<p>Write <code>hddAccessMs(seekMs, rpm, kb, mbPerSec)</code>: average time to read one block = seek + half a rotation + transfer time (kb ÷ 1000 ÷ mbPerSec seconds). Return milliseconds. Then write <code>randomReadsPerSec(seekMs, rpm, kb, mbPerSec)</code> (1000 ÷ access time, rounded down).</p>`,
        starter: `function hddAccessMs(seekMs, rpm, kb, mbPerSec) {
}

function randomReadsPerSec(seekMs, rpm, kb, mbPerSec) {
}

console.log(hddAccessMs(8.5, 7200, 4, 200), randomReadsPerSec(8.5, 7200, 4, 200));`,
        solution: `function hddAccessMs(seekMs, rpm, kb, mbPerSec) {
  const halfTurnMs = 0.5 * 60000 / rpm;
  const transferMs = kb / 1000 / mbPerSec * 1000;
  return seekMs + halfTurnMs + transferMs;
}

function randomReadsPerSec(seekMs, rpm, kb, mbPerSec) {
  return Math.floor(1000 / hddAccessMs(seekMs, rpm, kb, mbPerSec));
}

console.log(hddAccessMs(8.5, 7200, 4, 200), randomReadsPerSec(8.5, 7200, 4, 200));`,
        tests: `
          test('7200 rpm, 4 KB', () => assert(Math.abs(hddAccessMs(8.5, 7200, 4, 200) - 12.6867) < 0.001));
          test('about 78 random reads a second', () => assertEqual(randomReadsPerSec(8.5, 7200, 4, 200), 78));
          test('faster spin helps', () => assert(hddAccessMs(4, 15000, 4, 200) < hddAccessMs(4, 5400, 4, 200)));
          test('a big read is mostly transfer', () => assert(Math.abs(hddAccessMs(8.5, 7200, 100000, 200) - 512.67) < 0.01));
        `,
        hint: 'One turn takes 60000 ÷ rpm milliseconds; average wait is half of that.'
      }
    ],
    quiz: [
      { q: 'Storage differs from RAM because it…', options: ['Keeps data without power', 'Is faster', 'Is inside the CPU', 'Only holds the OS'], answer: 0, explain: 'Non-volatile.' },
      { q: 'What makes hard disks slow at random reads?', options: ['The head must seek and wait for the platter to rotate', 'They use too little power', 'They have no cache at all', 'They use NVMe'], answer: 0, explain: 'Milliseconds per access.' },
      { q: 'An SSD stores data in…', options: ['Flash memory cells', 'Magnetic platters', 'Optical discs', 'RAM'], answer: 0, explain: 'Managed by a controller.' },
      { q: 'Roughly what is SATA\'s speed limit?', options: ['550 MB/s', '7 GB/s', '50 MB/s', '1 TB/s'], answer: 0, explain: 'NVMe over PCIe is much faster.' },
      { q: 'An M.2 drive…', options: ['Can be SATA or NVMe', 'Is always a hard disk', 'Is always NVMe', 'Is a type of RAM'], answer: 0, explain: 'Check the slot.' },
      { q: 'The biggest speed upgrade for an old computer with a hard disk is usually…', options: ['Replacing the hard disk with an SSD', 'A new mouse', 'A bigger monitor', 'More USB ports'], answer: 0, explain: 'Boot and app launches get many times faster.' }
    ],
    project: {
      id: 'hdd-project',
      kind: 'decision',
      title: 'Plan the storage for a small office',
      instructions: `<p>A five-person design studio needs: fast laptops for everyday work; a shared place for 15 TB of project archives that are rarely opened; quick transfer of large video files to clients' offices; and a budget. Recommend the drive types, interfaces and capacities for each need, and explain why.</p>`,
      prompts: [
        { label: 'The laptops\' internal drives', rows: 2 },
        { label: 'The 15 TB shared archive', rows: 3 },
        { label: 'Carrying video to clients', rows: 2 },
        { label: 'What you would not spend money on, and why', rows: 2 }
      ],
      checklist: [
        'Laptops: NVMe SSDs (at least 512 GB to 1 TB) for fast boot and app launches.',
        'Archive: hard disks (for example in a network storage box), because cost per TB matters and access is rare and mostly sequential; ideally with redundancy (RAID, lesson 5) and backups.',
        'Transfers: a rugged external SSD over USB-C or Thunderbolt.',
        'Avoids paying for PCIe 5.0 speed or huge internal SSDs where it brings no benefit.'
      ],
      model: `<p><b>Laptops:</b> NVMe SSDs of 1 TB: the OS, apps and current projects open instantly. PCIe 4.0 is plenty; the difference from 5.0 is invisible in design work.</p>
        <p><b>Archive:</b> a small network storage box (NAS) with large hard disks, for example four 8 TB drives in RAID for redundancy, giving more than 15 TB usable. Hard disks are several times cheaper per terabyte, and archives are opened rarely and read from start to end, which hard disks handle well. Back it up as well (lesson 6).</p>
        <p><b>To clients:</b> a 2 TB external SSD over USB-C (or Thunderbolt): fast, small and shock-proof.</p>
        <p><b>Not worth it:</b> the fastest PCIe 5.0 drives, or SSDs for the archive: the cost is high and nobody would notice the speed.</p>`,
      hint: 'Match each need to speed, capacity, cost and portability.'
    }
  });
})();
