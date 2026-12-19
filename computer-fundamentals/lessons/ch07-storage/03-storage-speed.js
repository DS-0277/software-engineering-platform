(function () {
  window.LESSONS.push({
    id: 'storage-speed',
    title: 'Read and Write Speed: Sequential, Random and IOPS',
    summary: 'What storage speed numbers really mean: reading versus writing, sequential versus random access, MB/s, IOPS and latency, block sizes and queue depth, why small random reads decide how fast a computer feels, and how to read a drive spec sheet or a benchmark.',
    sections: [
      {
        heading: 'Read and write',
        html: `
          <p>Every time a program opens a file, the operating system <b>reads</b> its bytes from storage into RAM. Saving a file, installing an app or downloading something <b>writes</b> bytes from RAM to storage. Behind the scenes the OS reads and writes constantly: loading parts of programs, updating logs, caches and the page file.</p>
          <p>The OS talks to the drive in <b>blocks</b> (often 4 KB). Even changing one byte of a file means reading and writing at least one whole block. The OS also keeps a <b>write cache</b> in RAM: it says "saved" quickly and writes to the drive a moment later. That is why you should "eject" a USB stick before pulling it out: so the cache is flushed first.</p>`
      },
      {
        heading: 'Sequential versus random',
        html: `
          <ul>
            <li><b>Sequential</b> access reads or writes one long run of neighbouring blocks: copying a movie, exporting a video. Measured in <b>MB/s</b>.</li>
            <li><b>Random</b> access touches many small pieces scattered around the drive: booting, launching apps, a database, a web browser's cache. Measured in <b>IOPS</b> (input/output operations per second) or in MB/s at a 4 KB block size.</li>
          </ul>
          <table class="tbl">
            <tr><th></th><th>Sequential read</th><th>Random 4 KB read</th><th>Latency</th></tr>
            <tr><td>Hard disk</td><td>~200 MB/s</td><td>~100 IOPS (0.4 MB/s)</td><td>~10 ms</td></tr>
            <tr><td>SATA SSD</td><td>~550 MB/s</td><td>~10,000 IOPS at queue depth 1 (~40 MB/s)</td><td>~0.1 ms</td></tr>
            <tr><td>NVMe SSD</td><td>3,500 to 14,000 MB/s</td><td>~15,000 IOPS at QD1, up to ~1,000,000 IOPS with deep queues</td><td>~0.05 ms</td></tr>
          </table>
          <p>Look at the random column: a hard disk is around a hundred times slower than an SSD there, while sequentially it is "only" a few times slower. That is why an SSD transforms how fast a computer feels, while the jump from a good SATA SSD to a top NVMe drive is much less noticeable in everyday use.</p>`
      },
      {
        heading: 'IOPS, latency and queue depth',
        html: `
          <p>These numbers are linked:</p>
          <pre class="code-block">MB/s = IOPS × block size
IOPS (one request at a time) ≈ 1 ÷ latency</pre>
          <p><b>Queue depth</b> is how many requests are waiting at once. An SSD's controller can work on many requests in parallel across its flash chips, so its IOPS rise enormously at high queue depths. Spec sheets quote those huge numbers ("1,000,000 IOPS at QD32"), but a typical desktop program asks for one thing, waits, then asks for the next: queue depth 1 or 2. For everyday responsiveness, <b>low-queue-depth random reads</b> and latency matter most.</p>`,
        examples: [
          {
            code: `const mbps = (iops, kb) => iops * kb / 1000;
const iopsFromLatency = (ms) => Math.round(1000 / ms);

console.log('HDD, 10 ms latency:', iopsFromLatency(10), 'IOPS =', mbps(iopsFromLatency(10), 4), 'MB/s at 4 KB');
console.log('SSD, 0.08 ms latency:', iopsFromLatency(0.08), 'IOPS =', mbps(iopsFromLatency(0.08), 4), 'MB/s at 4 KB');
console.log('Same SSD, 1 MB blocks:', mbps(3000, 1000), 'MB/s');`
          }
        ]
      },
      {
        heading: 'Reading a spec sheet',
        html: `
          <p>A typical listing: "Up to 7,000 MB/s read, 6,000 MB/s write, 1,000K IOPS random read." Keep in mind:</p>
          <ul>
            <li>"Up to" numbers are best cases: large sequential blocks, an empty drive, a deep queue, and writes into the SLC cache (lesson 2).</li>
            <li>The interface caps everything: a PCIe 4.0 drive in a PCIe 3.0 slot runs at about 3.5 GB/s.</li>
            <li>Sustained writes after the cache fills, and random 4 KB at QD1, reveal more. Reviews and tools such as CrystalDiskMark (Windows), Blackmagic Disk Speed Test (Mac) or <code>fio</code> (Linux) measure them.</li>
            <li>For external drives, the cable and port matter too: USB 3.2 Gen 2 is about 1 GB/s; Thunderbolt or USB4 up to 3 to 4 GB/s (Chapter 8).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Judging a drive only by its sequential MB/s: everyday speed depends on random reads at low queue depth.',
      'Believing IOPS figures at queue depth 32 describe normal desktop use.',
      'Pulling out a USB drive without ejecting: data in the write cache may never reach it.',
      'Expecting a fast SSD to reach its rated speed in a slower slot or over a slow USB port.'
    ],
    recap: [
      'Reads copy data from storage to RAM; writes go the other way, often through a RAM write cache.',
      'Sequential access is measured in MB/s; random access in IOPS (or MB/s at 4 KB).',
      'MB/s = IOPS × block size; at queue depth 1, IOPS ≈ 1 ÷ latency.',
      'SSDs beat hard disks by around 100× at random access, the thing that makes computers feel fast.',
      '"Up to" specs are best cases; the interface, cache and queue depth limit real speed.'
    ],
    exercises: [
      {
        id: 'iops-est',
        kind: 'estimate',
        title: 'IOPS to MB/s',
        instructions: '<p>An SSD does 12,000 random reads per second of 4 KB each. How many <b>MB/s</b> is that?</p>',
        answer: 48,
        range: [47, 50],
        unit: 'MB/s',
        steps: '12,000 × 4 KB = 48,000 KB/s = <b>48 MB/s</b>. Far below the "7,000 MB/s" on the box, which is sequential.',
        hint: 'MB/s = IOPS × block size.'
      },
      {
        id: 'iops-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Sequential or random?',
        instructions: '<p>Is each task mostly sequential or mostly random access?</p>',
        buckets: ['Mostly sequential', 'Mostly random'],
        items: [
          { text: 'Copying a 50 GB movie to an external drive', bucket: 'Mostly sequential', why: 'One long run of blocks.' },
          { text: 'Booting the operating system', bucket: 'Mostly random', why: 'Thousands of small files and pieces.' },
          { text: 'A database answering many small queries', bucket: 'Mostly random', why: 'Small reads scattered across the data.' },
          { text: 'Exporting a long video file', bucket: 'Mostly sequential', why: 'The output is written in order.' },
          { text: 'Launching a large app with many small resources', bucket: 'Mostly random', why: 'Many separate small files.' }
        ],
        hint: 'One big file in order, or many small pieces?'
      },
      {
        id: 'iops-code',
        title: 'How long will it take?',
        instructions: `<p>Write <code>timeSec(job, drive)</code>. <code>job</code> is <code>{ files, kbEach }</code>; <code>drive</code> is <code>{ seqMBs, latencyMs }</code>. Each file costs one latency (finding it) plus its transfer time at the sequential speed (kbEach ÷ 1000 ÷ seqMBs seconds). Return the total seconds, rounded to 2 decimals.</p>`,
        starter: `function timeSec(job, drive) {
}

const hdd = { seqMBs: 200, latencyMs: 10 }, ssd = { seqMBs: 3500, latencyMs: 0.08 };
console.log(timeSec({ files: 1, kbEach: 5e6 }, hdd), timeSec({ files: 20000, kbEach: 20 }, hdd), timeSec({ files: 20000, kbEach: 20 }, ssd));`,
        solution: `function timeSec(job, drive) {
  const perFile = drive.latencyMs / 1000 + job.kbEach / 1000 / drive.seqMBs;
  return Math.round(job.files * perFile * 100) / 100;
}

const hdd = { seqMBs: 200, latencyMs: 10 }, ssd = { seqMBs: 3500, latencyMs: 0.08 };
console.log(timeSec({ files: 1, kbEach: 5e6 }, hdd), timeSec({ files: 20000, kbEach: 20 }, hdd), timeSec({ files: 20000, kbEach: 20 }, ssd));`,
        tests: `
          const hdd = { seqMBs: 200, latencyMs: 10 }, ssd = { seqMBs: 3500, latencyMs: 0.08 };
          test('one big file on a hard disk', () => assertEqual(timeSec({ files: 1, kbEach: 5e6 }, hdd), 25.01));
          test('20,000 small files on a hard disk', () => assertEqual(timeSec({ files: 20000, kbEach: 20 }, hdd), 202));
          test('the same on an SSD', () => assertEqual(timeSec({ files: 20000, kbEach: 20 }, ssd), 1.71));
        `,
        hint: 'Per file: latency in seconds plus size in MB ÷ MB/s. Multiply by the number of files.'
      }
    ],
    quiz: [
      { q: 'IOPS measures…', options: ['Input/output operations per second', 'Internet speed', 'CPU instructions', 'Power use'], answer: 0, explain: 'Key for random access.' },
      { q: 'Which matters most for how fast a computer feels?', options: ['Small random reads at low queue depth', 'Maximum sequential write', 'Drive colour', 'Capacity'], answer: 0, explain: 'Booting and launching are random.' },
      { q: '10,000 IOPS of 4 KB blocks is…', options: ['40 MB/s', '4 GB/s', '400 MB/s', '4 MB/s'], answer: 0, explain: '10,000 × 4 KB.' },
      { q: 'Why eject a USB stick before removing it?', options: ['So the write cache is flushed to the stick', 'To charge it', 'To format it', 'It is just a habit'], answer: 0, explain: 'Otherwise recent saves may be lost.' },
      { q: 'A PCIe 4.0 SSD in a PCIe 3.0 slot…', options: ['Is limited to about PCIe 3.0 speed', 'Will not work at all', 'Runs faster', 'Becomes a SATA drive'], answer: 0, explain: 'The interface caps speed.' },
      { q: 'Queue depth means…', options: ['How many requests are waiting at once', 'The drive\'s physical depth', 'The number of files', 'The size of the cache'], answer: 0, explain: 'Desktop use is usually QD1 to 2.' }
    ],
    project: {
      id: 'iops-project',
      title: 'Storage benchmark report',
      instructions: `<p>Write <code>report(drive)</code> for <code>{ name, seqReadMBs, seqWriteMBs, randReadIOPS, randWriteIOPS, cacheGB, afterCacheMBs }</code>. Return:</p>
        <ul>
          <li><code>random4kReadMBs</code> and <code>random4kWriteMBs</code>: IOPS × 4 ÷ 1000, rounded to 1 decimal.</li>
          <li><code>copySec(gb)</code>: a function returning the seconds to write <code>gb</code> gigabytes: the first <code>cacheGB</code> at <code>seqWriteMBs</code>, the rest at <code>afterCacheMBs</code> (1 GB = 1000 MB). Round to 1 decimal.</li>
          <li><code>verdict</code>: <code>'great for everyday use'</code> if random 4 KB read is at least 40 MB/s, <code>'fine'</code> if at least 10, otherwise <code>'slow'</code>.</li>
        </ul>`,
      starter: `function report(drive) {
}

const qlc = { name: 'QLC NVMe', seqReadMBs: 5000, seqWriteMBs: 4500, randReadIOPS: 14000, randWriteIOPS: 40000, cacheGB: 50, afterCacheMBs: 150 };
const r = report(qlc);
console.log(r.random4kReadMBs, r.verdict, r.copySec(20), r.copySec(200));`,
      solution: `function report(drive) {
  const r1 = (x) => Math.round(x * 10) / 10;
  const readMBs = r1(drive.randReadIOPS * 4 / 1000);
  return {
    random4kReadMBs: readMBs,
    random4kWriteMBs: r1(drive.randWriteIOPS * 4 / 1000),
    copySec(gb) {
      const fast = Math.min(gb, drive.cacheGB), slow = Math.max(0, gb - drive.cacheGB);
      return r1(fast * 1000 / drive.seqWriteMBs + slow * 1000 / drive.afterCacheMBs);
    },
    verdict: readMBs >= 40 ? 'great for everyday use' : readMBs >= 10 ? 'fine' : 'slow'
  };
}

const qlc = { name: 'QLC NVMe', seqReadMBs: 5000, seqWriteMBs: 4500, randReadIOPS: 14000, randWriteIOPS: 40000, cacheGB: 50, afterCacheMBs: 150 };
const r = report(qlc);
console.log(r.random4kReadMBs, r.verdict, r.copySec(20), r.copySec(200));`,
      tests: `
        const qlc = { name: 'QLC NVMe', seqReadMBs: 5000, seqWriteMBs: 4500, randReadIOPS: 14000, randWriteIOPS: 40000, cacheGB: 50, afterCacheMBs: 150 };
        test('random read MB/s', () => assertEqual(report(qlc).random4kReadMBs, 56));
        test('random write MB/s', () => assertEqual(report(qlc).random4kWriteMBs, 160));
        test('fits in cache', () => assertEqual(report(qlc).copySec(20), 4.4));
        test('cache runs out', () => assertEqual(report(qlc).copySec(200), 1011.1));
        test('verdicts', () => { assertEqual(report(qlc).verdict, 'great for everyday use'); assertEqual(report({ ...qlc, randReadIOPS: 100 }).verdict, 'slow'); assertEqual(report({ ...qlc, randReadIOPS: 5000 }).verdict, 'fine'); });
      `,
      hint: 'copySec splits the gigabytes into the part that fits in the cache and the rest.'
    }
  });
})();
