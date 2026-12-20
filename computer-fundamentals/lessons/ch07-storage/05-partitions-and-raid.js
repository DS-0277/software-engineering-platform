(function () {
  window.LESSONS.push({
    id: 'partitions-and-raid',
    title: 'Partitions, Formatting and RAID',
    summary: 'How one physical drive is split and prepared for use: partitions and partition tables (MBR and GPT), volumes and drive letters versus mount points, quick and full formatting, and RAID: combining several drives for speed (RAID 0), safety (RAID 1) or both (RAID 5, 6 and 10), and why RAID is still not a backup.',
    sections: [
      {
        heading: 'Partitions',
        html: `
          <p>A <b>partition</b> is a section of a drive that the operating system treats as a separate disk. One physical drive can hold several: a small hidden <b>EFI system partition</b> with the boot loader, the main system partition, a recovery partition, perhaps a second OS for dual-booting.</p>
          <p>The list of partitions is kept in a <b>partition table</b> at the start of the drive:</p>
          <ul>
            <li><b>MBR</b> (master boot record): the old scheme from 1983; at most 4 primary partitions and 2 TB drives.</li>
            <li><b>GPT</b> (GUID partition table): the modern standard, used with UEFI firmware (Chapter 8); practically unlimited sizes and 128 partitions, with a backup copy at the end of the drive.</li>
          </ul>
          <p>Tools: <b>Disk Management</b> on Windows, <b>Disk Utility</b> on macOS, <code>lsblk</code>, <code>fdisk</code> or GParted on Linux.</p>`
      },
      {
        heading: 'Volumes, drive letters and mount points',
        html: `
          <p>A partition formatted with a file system becomes a <b>volume</b> the OS can use. Each OS shows volumes differently:</p>
          <ul>
            <li><b>Windows</b> gives each a <b>drive letter</b>: <code>C:</code> for the system, <code>D:</code> or <code>E:</code> for others and USB sticks.</li>
            <li><b>macOS and Linux</b> have one tree starting at <code>/</code>; other volumes are <b>mounted</b> at a folder, such as <code>/Volumes/USB</code> on a Mac or <code>/media/ada/USB</code> or <code>/mnt/data</code> on Linux.</li>
          </ul>
          <p>APFS can also hold several volumes inside one container that share free space, which is how a Mac keeps its read-only system volume separate from your data volume.</p>`
      },
      {
        heading: 'Formatting',
        html: `
          <p><b>Formatting</b> writes a fresh, empty file system onto a partition: a new journal, an empty root folder and an empty free-space map. Everything previously on it becomes unreachable.</p>
          <ul>
            <li>A <b>quick format</b> only writes those new structures; on a hard disk the old data stays on the platters until overwritten.</li>
            <li>A <b>full format</b> also scans (and on Windows, zero-fills) every sector, taking hours on a big hard disk.</li>
            <li>On an SSD, formatting sends TRIM for the whole drive, so the old data is effectively gone.</li>
          </ul>
          <p>Double-check the drive before formatting: picking the wrong disk in a list is one of the most common ways people lose data.</p>`
      },
      {
        heading: 'RAID levels',
        html: `
          <p><b>RAID</b> (redundant array of independent disks) combines several drives into one volume:</p>
          <table class="tbl">
            <tr><th>Level</th><th>How</th><th>Usable space (n drives)</th><th>Survives</th><th>Good for</th></tr>
            <tr><td><b>RAID 0</b> (striping)</td><td>Data split across drives in stripes</td><td>all n</td><td>no failures</td><td>Speed only (scratch space)</td></tr>
            <tr><td><b>RAID 1</b> (mirroring)</td><td>Every drive holds the same copy</td><td>1 drive</td><td>n − 1 failures</td><td>Simple safety</td></tr>
            <tr><td><b>RAID 5</b></td><td>Stripes plus <b>parity</b> (XOR) spread over all drives</td><td>n − 1</td><td>1 failure</td><td>Home and office NAS boxes</td></tr>
            <tr><td><b>RAID 6</b></td><td>Like RAID 5 with two parity blocks</td><td>n − 2</td><td>2 failures</td><td>Large arrays</td></tr>
            <tr><td><b>RAID 10</b></td><td>Mirrored pairs, striped together</td><td>n ÷ 2</td><td>1 per pair</td><td>Fast and safe databases</td></tr>
          </table>
          <p><b>Parity</b> uses the XOR operation from Chapter 3: parity = A XOR B XOR C. If drive B dies, B = A XOR C XOR parity. When a drive fails, the array keeps working (more slowly) while a new drive is <b>rebuilt</b> from the others.</p>`,
        examples: [
          {
            code: `const A = 0b10110010, B = 0b01101100, C = 0b11100001;   // one byte from each data drive
const parity = A ^ B ^ C;                                  // stored on the parity drive
console.log('parity:', parity.toString(2).padStart(8, '0'));

// drive B fails: rebuild it from the survivors
const rebuiltB = A ^ C ^ parity;
console.log('rebuilt B:', rebuiltB.toString(2).padStart(8, '0'), rebuiltB === B ? '✓ matches' : '✗');`
          }
        ]
      },
      {
        heading: 'RAID is not a backup',
        html: `
          <p>RAID protects against one thing: a drive dying. It does <b>not</b> protect against:</p>
          <ul>
            <li>deleting or overwriting a file by mistake (the deletion is mirrored instantly),</li>
            <li>ransomware encrypting your files,</li>
            <li>file-system corruption, a faulty controller or power supply frying every drive,</li>
            <li>theft, fire or flood taking the whole box.</li>
          </ul>
          <p>For all of those you need real backups, the topic of the next lesson.</p>`
      }
    ],
    mistakes: [
      'Using RAID 0 for important data: one failed drive loses everything.',
      'Treating RAID as a backup: mistakes and ransomware are copied to every drive.',
      'Formatting the wrong drive: check the size and name twice.',
      'Using MBR on a drive larger than 2 TB: the space beyond 2 TB is unusable; use GPT.'
    ],
    recap: [
      'Partitions split one drive into separate disks; GPT (modern) replaced MBR.',
      'Windows uses drive letters; macOS and Linux mount volumes into one folder tree.',
      'Formatting writes a new empty file system; quick format leaves old data on hard disks.',
      'RAID 0 = speed, RAID 1 = mirror, RAID 5/6 = parity, RAID 10 = mirror + stripe; parity is XOR.',
      'RAID survives drive failures, but it is not a backup.'
    ],
    exercises: [
      {
        id: 'raid-est',
        kind: 'estimate',
        title: 'Usable space',
        instructions: '<p>A NAS has four 8 TB drives in RAID 5. How many <b>TB</b> are usable?</p>',
        answer: 24,
        range: [24, 24],
        unit: 'TB',
        steps: 'RAID 5 gives n − 1 drives of space: 3 × 8 TB = <b>24 TB</b>; one drive\'s worth holds parity.',
        hint: 'One drive\'s worth of space goes to parity.'
      },
      {
        id: 'raid-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which RAID level?',
        instructions: '<p>Pick the best RAID level for each need.</p>',
        buckets: ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 10'],
        items: [
          { text: 'Maximum speed for temporary video render files that can be recreated', bucket: 'RAID 0', why: 'Speed, no safety needed.' },
          { text: 'Two drives in a small home server; keep working if one dies', bucket: 'RAID 1', why: 'A simple mirror.' },
          { text: 'Four drives, as much space as possible while surviving one failure', bucket: 'RAID 5', why: 'n − 1 usable.' },
          { text: 'A busy database that needs both speed and redundancy', bucket: 'RAID 10', why: 'Striped mirrors.' }
        ],
        hint: 'Speed only, simple copy, space-efficient safety, or speed plus safety?'
      },
      {
        id: 'raid-code',
        title: 'RAID calculator',
        instructions: `<p>Write <code>raid(level, drives, tbEach)</code> returning <code>{ usableTB, survives }</code> for levels 0, 1, 5, 6 and 10 (see the table; for RAID 10, <code>survives</code> is 1, the guaranteed number). Throw an error if there are too few drives: RAID 0 and 1 need 2, RAID 5 needs 3, RAID 6 needs 4, RAID 10 needs 4 and an even number.</p>`,
        starter: `function raid(level, drives, tbEach) {
}

console.log(raid(5, 4, 8), raid(1, 2, 4), raid(10, 6, 2));`,
        solution: `function raid(level, drives, tbEach) {
  const min = { 0: 2, 1: 2, 5: 3, 6: 4, 10: 4 }[level];
  if (min === undefined) throw new Error('unknown level');
  if (drives < min || (level === 10 && drives % 2)) throw new Error('not enough drives');
  switch (level) {
    case 0: return { usableTB: drives * tbEach, survives: 0 };
    case 1: return { usableTB: tbEach, survives: drives - 1 };
    case 5: return { usableTB: (drives - 1) * tbEach, survives: 1 };
    case 6: return { usableTB: (drives - 2) * tbEach, survives: 2 };
    case 10: return { usableTB: drives / 2 * tbEach, survives: 1 };
  }
}

console.log(raid(5, 4, 8), raid(1, 2, 4), raid(10, 6, 2));`,
        tests: `
          test('RAID 5', () => assertEqual(JSON.stringify(raid(5, 4, 8)), JSON.stringify({ usableTB: 24, survives: 1 })));
          test('RAID 0', () => assertEqual(raid(0, 3, 2).usableTB, 6));
          test('RAID 1 mirror of three', () => assertEqual(raid(1, 3, 4).survives, 2));
          test('RAID 6', () => assertEqual(raid(6, 6, 10).usableTB, 40));
          test('RAID 10', () => assertEqual(raid(10, 6, 2).usableTB, 6));
          test('too few drives', () => { assertThrows(() => raid(5, 2, 1)); assertThrows(() => raid(10, 5, 1)); });
        `,
        hint: 'Check the minimums first, then one case per level.'
      }
    ],
    quiz: [
      { q: 'GPT is…', options: ['The modern partition table used with UEFI', 'A file system', 'A RAID level', 'A type of SSD'], answer: 0, explain: 'It replaced MBR.' },
      { q: 'On macOS, a USB drive appears…', options: ['Mounted under /Volumes', 'As drive D:', 'Inside the Bin', 'Only in Finder\'s sidebar, nowhere else'], answer: 0, explain: 'One folder tree.' },
      { q: 'A quick format on a hard disk…', options: ['Writes a new empty file system; old data stays until overwritten', 'Securely erases everything', 'Repairs bad sectors', 'Adds a partition'], answer: 0, explain: 'Full format scans every sector.' },
      { q: 'RAID 0 with two drives survives how many drive failures?', options: ['0', '1', '2', 'Any number'], answer: 0, explain: 'Striping has no redundancy.' },
      { q: 'RAID 5 parity is calculated with…', options: ['XOR', 'Addition', 'Encryption', 'Compression'], answer: 0, explain: 'Any one missing value can be rebuilt.' },
      { q: 'Why is RAID not a backup?', options: ['Deletions, ransomware and fire affect every drive at once', 'RAID is too slow', 'RAID loses data daily', 'Backups are faster'], answer: 0, explain: 'It only guards against drive failure.' }
    ],
    project: {
      id: 'raid-project',
      title: 'RAID 5 striping and rebuild',
      instructions: `<p>Simulate RAID 5 on byte arrays. Write:</p>
        <ul>
          <li><code>stripe(data, drives)</code>: split the <code>data</code> array of numbers (0 to 255) into rows of <code>drives − 1</code> data bytes (pad the last row with zeros). For each row, add a parity byte (XOR of the row). The parity's position rotates: in row <code>r</code> it goes on drive <code>(drives − 1 − r) mod drives</code>, and the data fills the other drives in order. Return an array of <code>drives</code> arrays (one per drive).</li>
          <li><code>rebuild(disks, lost)</code>: given the disks with disk <code>lost</code> replaced by <code>null</code>, return the lost disk's contents (XOR of the others, byte by byte).</li>
          <li><code>unstripe(disks, length)</code>: read the data back in order, skipping parity, and return the first <code>length</code> bytes.</li>
        </ul>`,
      starter: `function stripe(data, drives) {
}

function rebuild(disks, lost) {
}

function unstripe(disks, length) {
}

const data = [72, 101, 108, 108, 111, 33, 7];
const disks = stripe(data, 4);
console.log(disks);
const broken = disks.slice(); broken[1] = null;
console.log(rebuild(broken, 1), unstripe(disks, data.length));`,
      solution: `function stripe(data, drives) {
  const disks = Array.from({ length: drives }, () => []);
  const per = drives - 1;
  const rows = Math.ceil(data.length / per);
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let i = 0; i < per; i++) row.push(data[r * per + i] || 0);
    const parity = row.reduce((p, b) => p ^ b, 0);
    const pDrive = (drives - 1 - r % drives + drives) % drives;
    let k = 0;
    for (let d = 0; d < drives; d++) disks[d].push(d === pDrive ? parity : row[k++]);
  }
  return disks;
}

function rebuild(disks, lost) {
  const len = disks.find((d) => d).length;
  const out = [];
  for (let i = 0; i < len; i++) {
    let x = 0;
    disks.forEach((d, j) => { if (j !== lost) x ^= d[i]; });
    out.push(x);
  }
  return out;
}

function unstripe(disks, length) {
  const drives = disks.length, out = [];
  for (let r = 0; r < disks[0].length; r++) {
    const pDrive = (drives - 1 - r % drives + drives) % drives;
    for (let d = 0; d < drives; d++) if (d !== pDrive) out.push(disks[d][r]);
  }
  return out.slice(0, length);
}

const data = [72, 101, 108, 108, 111, 33, 7];
const disks = stripe(data, 4);
console.log(disks);
const broken = disks.slice(); broken[1] = null;
console.log(rebuild(broken, 1), unstripe(disks, data.length));`,
      tests: `
        const data = [72, 101, 108, 108, 111, 33, 7];
        test('layout with rotating parity', () => assertEqual(JSON.stringify(stripe(data, 4)), JSON.stringify([[72, 108, 7], [101, 111, 7], [108, 34, 0], [65, 33, 0]])));
        test('round trip', () => assertEqual(unstripe(stripe(data, 4), data.length).join(), data.join()));
        test('rebuild any lost disk', () => { const d = stripe(data, 4); for (let k = 0; k < 4; k++) { const b = d.slice(); b[k] = null; assertEqual(rebuild(b, k).join(), d[k].join()); } });
        test('three drives', () => assertEqual(unstripe(stripe([1, 2, 3, 4, 5], 3), 5).join(), '1,2,3,4,5'));
      `,
      hint: 'For row r, the parity drive is (drives − 1 − r) mod drives. XOR is its own inverse, so rebuilding is just XOR of all surviving disks.'
    }
  });
})();
