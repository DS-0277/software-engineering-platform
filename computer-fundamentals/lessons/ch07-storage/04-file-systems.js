(function () {
  window.LESSONS.push({
    id: 'file-systems',
    title: 'File Systems: How Files Are Stored',
    summary: 'How a drive full of numbered blocks becomes folders and files: what a file system keeps track of (names, folders, sizes, dates, permissions, which blocks hold the data), inodes and the master file table, fragmentation, journaling and crash safety, what deleting really does, and a comparison of NTFS, APFS, ext4, FAT32 and exFAT.',
    sections: [
      {
        heading: 'From blocks to files',
        html: `
          <p>To the computer, a drive is just a long row of numbered blocks: block 0, block 1, … up to hundreds of millions. It has no idea what a "file" or a "folder" is. A <b>file system</b> is the set of rules and data structures, stored on the drive itself, that organises those blocks into named files inside folders.</p>
          <p>For every file it records:</p>
          <ul>
            <li>the <b>name</b> and which <b>folder</b> (directory) it is in,</li>
            <li>its <b>size</b>, and dates: created, modified, last opened,</li>
            <li><b>permissions</b>: who may read, change or run it (Chapter 10),</li>
            <li>and, most importantly, <b>which blocks hold its contents</b>, in order.</li>
          </ul>
          <p>This information about the file is called <b>metadata</b>. The file system also keeps track of which blocks are free.</p>`
      },
      {
        heading: 'Inodes, the MFT and folders',
        html: `
          <p>Unix-style file systems (ext4 on Linux, and similar ideas in APFS) give every file an <b>inode</b>: a small record holding its metadata and the list of its blocks. A <b>directory</b> is itself just a special file containing a table of names and the inode numbers they point to. NTFS on Windows keeps a similar record for every file in its <b>master file table</b> (MFT).</p>
          <p>Opening <code>/home/ada/notes.txt</code> means: read the root directory, find "home" and its inode, read that directory, find "ada", then find "notes.txt", then read the blocks its record lists. Because a name is only an entry in a directory, <b>moving</b> a file within the same drive is instant: only the directory entries change, not the data.</p>
          <p>Files are stored in units of the file system's <b>block</b> or <b>cluster</b> size, often 4 KB. A 1-byte file still takes a whole block on disk, which is why "size on disk" can be larger than "size".</p>`
      },
      {
        heading: 'Fragmentation',
        html: `
          <p>As files are created, grown and deleted, free space gets scattered. A big new file may have to be split into pieces in different places: it becomes <b>fragmented</b>. On a hard disk this hurts, because every piece means another seek; Windows "defragments" hard disks automatically to put pieces back together. On SSDs, random access is fast, so fragmentation hardly matters, and defragmenting would only add wear. Modern OSes send TRIM to SSDs instead.</p>`
      },
      {
        heading: 'Journaling and crash safety',
        html: `
          <p>Saving a file can mean updating several places: the data blocks, the file's record, the directory and the free-space map. If the power fails half-way, the file system could be left inconsistent, with blocks marked used that belong to nothing, or a file pointing at garbage.</p>
          <p>A <b>journaling</b> file system (NTFS, ext4, and others) first writes a note of what it is about to do into a <b>journal</b>, then does it, then marks the note done. After a crash it replays or discards unfinished notes, so the structure is always consistent. <b>APFS</b> and Btrfs use <b>copy-on-write</b> instead: they never overwrite live data, but write new versions elsewhere and then switch a pointer, which also makes instant <b>snapshots</b> possible (used by Time Machine, lesson 6). Older FAT32 and exFAT have no journal, which is why removing a USB stick without ejecting can corrupt it.</p>`
      },
      {
        heading: 'What deleting really does',
        html: `
          <p>Deleting a file normally moves it to the <b>Recycle Bin</b> or <b>Bin</b>, which is just another folder. Emptying the bin removes the directory entry and marks the file's blocks as free. The data itself is usually still there until the blocks are reused, which is how undelete and recovery tools can work on hard disks.</p>
          <p>On SSDs, TRIM tells the drive the blocks are free, and the controller erases them soon after, so recovery is usually impossible. To really destroy data on a drive you are giving away, use full-disk encryption from the start (then just discard the key), or the OS's secure-erase option.</p>`
      },
      {
        heading: 'Common file systems compared',
        html: `
          <table class="tbl">
            <tr><th>File system</th><th>Where you meet it</th><th>Notes</th></tr>
            <tr><td><b>NTFS</b></td><td>Windows internal drives</td><td>Journaling, permissions, encryption, compression. macOS can read but not write it without extra software.</td></tr>
            <tr><td><b>APFS</b></td><td>Macs, iPhones, iPads</td><td>Copy-on-write, snapshots, built-in encryption, designed for SSDs. Windows cannot read it natively.</td></tr>
            <tr><td><b>ext4</b></td><td>Most Linux systems (and inside Android)</td><td>Journaling, mature and fast. Alternatives: Btrfs, XFS, ZFS.</td></tr>
            <tr><td><b>FAT32</b></td><td>Old USB sticks, SD cards, some devices</td><td>Works everywhere, but <b>no file may be larger than 4 GB</b>, and no journal or permissions.</td></tr>
            <tr><td><b>exFAT</b></td><td>Modern USB sticks, SD cards, external drives shared between Mac and Windows</td><td>Like FAT32 without the 4 GB limit. Readable and writable on Windows, macOS, Linux, cameras and consoles.</td></tr>
          </table>
          <p>The usual advice: leave the internal drive on your OS's own file system, and format a drive you will move between Windows and Mac as <b>exFAT</b>.</p>`
      }
    ],
    mistakes: [
      'Trying to copy a 5 GB video to a FAT32 stick: files over 4 GB are not allowed; use exFAT.',
      'Thinking emptying the bin erases the data: the blocks are only marked free (except on SSDs after TRIM).',
      'Defragmenting an SSD: unnecessary and adds wear.',
      'Formatting a shared external drive as NTFS or APFS when it needs to work on both Windows and Mac.'
    ],
    recap: [
      'A file system turns numbered blocks into named files and folders, storing metadata and block lists.',
      'Inodes (ext4) and the MFT (NTFS) hold each file\'s record; directories map names to records.',
      'Fragmentation slows hard disks but hardly matters on SSDs.',
      'Journaling (NTFS, ext4) and copy-on-write (APFS, Btrfs) keep the structure consistent after a crash.',
      'NTFS for Windows, APFS for Apple, ext4 for Linux, exFAT for sharing; FAT32 has a 4 GB file limit.'
    ],
    exercises: [
      {
        id: 'fs-est',
        kind: 'estimate',
        title: 'Size on disk',
        instructions: '<p>A folder holds 1,000 tiny files of 100 bytes each. The file system uses 4 KB (4,096-byte) blocks. How many <b>KB</b> do they take on disk (1 KB = 1,024 bytes)?</p>',
        answer: 4000,
        range: [4000, 4000],
        unit: 'KB',
        steps: 'Each file needs one whole 4 KB block: 1,000 × 4 KB = <b>4,000 KB</b>, although the data is only about 98 KB.',
        hint: 'Each file uses at least one whole block.'
      },
      {
        id: 'fs-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Format the shared drive',
        instructions: '<p>A video editor needs an external SSD that works on both their Windows PC and their Mac, and some files are 20 GB. Which file system?</p>',
        options: [
          { text: 'FAT32', why: 'Files over 4 GB are not allowed.' },
          { text: 'NTFS', why: 'macOS can only read NTFS without extra software.' },
          { text: 'exFAT', why: 'Yes: read and write on both, no 4 GB limit.' },
          { text: 'APFS', why: 'Windows cannot read APFS natively.' }
        ],
        answer: 2,
        hint: 'Both systems must be able to write it, and big files must fit.'
      },
      {
        id: 'fs-code',
        title: 'Resolve a path',
        instructions: `<p>A tiny file system is a map of inode numbers to records. A directory record is <code>{ type: 'dir', entries: { name: inode } }</code>; a file record is <code>{ type: 'file', blocks: [...] }</code>. Inode 1 is the root <code>/</code>. Write <code>resolve(fs, path)</code> that follows a path such as <code>'/home/ada/notes.txt'</code> and returns the inode number, or throws an error containing <code>'not found'</code>. Also throw if a middle part of the path is a file, not a directory.</p>`,
        starter: `const fs = {
  1: { type: 'dir', entries: { home: 2, etc: 5 } },
  2: { type: 'dir', entries: { ada: 3 } },
  3: { type: 'dir', entries: { 'notes.txt': 4 } },
  4: { type: 'file', blocks: [812, 813, 1020] },
  5: { type: 'dir', entries: {} }
};

function resolve(fs, path) {
}

console.log(resolve(fs, '/home/ada/notes.txt'), fs[resolve(fs, '/home/ada/notes.txt')].blocks);`,
        solution: `const fs = {
  1: { type: 'dir', entries: { home: 2, etc: 5 } },
  2: { type: 'dir', entries: { ada: 3 } },
  3: { type: 'dir', entries: { 'notes.txt': 4 } },
  4: { type: 'file', blocks: [812, 813, 1020] },
  5: { type: 'dir', entries: {} }
};

function resolve(fs, path) {
  let inode = 1;                                   // start at the root
  for (const part of path.split('/').filter(Boolean)) {
    const rec = fs[inode];
    if (rec.type !== 'dir') throw new Error(part + ': not found (parent is a file)');
    if (!(part in rec.entries)) throw new Error(part + ': not found');
    inode = rec.entries[part];
  }
  return inode;
}

console.log(resolve(fs, '/home/ada/notes.txt'), fs[resolve(fs, '/home/ada/notes.txt')].blocks);`,
        tests: `
          test('a file', () => assertEqual(resolve(fs, '/home/ada/notes.txt'), 4));
          test('a directory', () => assertEqual(resolve(fs, '/home/ada'), 3));
          test('the root', () => assertEqual(resolve(fs, '/'), 1));
          test('missing name', () => assertThrows(() => resolve(fs, '/home/bob')));
          test('file in the middle', () => assertThrows(() => resolve(fs, '/home/ada/notes.txt/more')));
        `,
        hint: 'Split on "/", skip empty parts, and walk from inode 1 through each directory\'s entries.'
      }
    ],
    quiz: [
      { q: 'A file system…', options: ['Organises a drive\'s blocks into named files and folders', 'Is the same as the operating system', 'Is a type of RAM', 'Speeds up the CPU'], answer: 0, explain: 'Stored on the drive itself.' },
      { q: 'What is the largest single file FAT32 can hold?', options: ['4 GB', '2 TB', 'Unlimited', '640 KB'], answer: 0, explain: 'Use exFAT for bigger files.' },
      { q: 'Which file system do Macs use?', options: ['APFS', 'NTFS', 'ext4', 'FAT16'], answer: 0, explain: 'Apple File System.' },
      { q: 'Journaling protects against…', options: ['An inconsistent file system after a crash or power cut', 'Viruses', 'Running out of space', 'Slow Wi-Fi'], answer: 0, explain: 'Note first, then act.' },
      { q: 'Why is moving a file within the same drive instant?', options: ['Only directory entries change; the data stays put', 'The data is compressed', 'The file is deleted', 'The SSD is fast'], answer: 0, explain: 'Names are just entries.' },
      { q: 'After emptying the bin on a hard disk, the data…', options: ['Usually remains until the blocks are reused', 'Is overwritten with zeros immediately', 'Moves to the cloud', 'Goes to RAM'], answer: 0, explain: 'Which is how recovery tools work.' }
    ],
    project: {
      id: 'fs-project',
      title: 'A block-based file system',
      instructions: `<p>Write <code>makeFS(totalBlocks, blockSize)</code> returning an object with:</p>
        <ul>
          <li><code>create(name, bytes)</code>: allocate <code>ceil(bytes ÷ blockSize)</code> blocks (at least 1), taking the <b>lowest-numbered free blocks</b> (they do not have to be next to each other). Throw an error containing <code>'exists'</code> if the name is taken, or <code>'no space'</code> if there are not enough free blocks (allocate nothing in that case).</li>
          <li><code>remove(name)</code>: free its blocks (throw <code>'not found'</code> if missing).</li>
          <li><code>blocksOf(name)</code>: its block numbers in order.</li>
          <li><code>fragments(name)</code>: how many separate runs of consecutive blocks it has (1 = not fragmented).</li>
          <li><code>freeBlocks()</code>: the number of free blocks.</li>
        </ul>`,
      starter: `function makeFS(totalBlocks, blockSize) {
}

const fsys = makeFS(10, 4096);
fsys.create('a.txt', 5000); fsys.create('b.jpg', 9000); fsys.create('c.doc', 4000);
fsys.remove('b.jpg');
fsys.create('d.mov', 20000);
console.log(fsys.blocksOf('d.mov'), fsys.fragments('d.mov'), fsys.freeBlocks());`,
      solution: `function makeFS(totalBlocks, blockSize) {
  const used = new Array(totalBlocks).fill(false);
  const files = new Map();
  return {
    create(name, bytes) {
      if (files.has(name)) throw new Error(name + ' exists');
      const need = Math.max(1, Math.ceil(bytes / blockSize));
      const pick = [];
      for (let b = 0; b < totalBlocks && pick.length < need; b++) if (!used[b]) pick.push(b);
      if (pick.length < need) throw new Error('no space for ' + name);
      pick.forEach((b) => { used[b] = true; });
      files.set(name, pick);
    },
    remove(name) {
      if (!files.has(name)) throw new Error(name + ' not found');
      files.get(name).forEach((b) => { used[b] = false; });
      files.delete(name);
    },
    blocksOf(name) {
      return files.get(name).slice();
    },
    fragments(name) {
      const bl = files.get(name);
      let runs = 1;
      for (let i = 1; i < bl.length; i++) if (bl[i] !== bl[i - 1] + 1) runs++;
      return runs;
    },
    freeBlocks() {
      return used.filter((u) => !u).length;
    }
  };
}

const fsys = makeFS(10, 4096);
fsys.create('a.txt', 5000); fsys.create('b.jpg', 9000); fsys.create('c.doc', 4000);
fsys.remove('b.jpg');
fsys.create('d.mov', 20000);
console.log(fsys.blocksOf('d.mov'), fsys.fragments('d.mov'), fsys.freeBlocks());`,
      tests: `
        test('blocks allocated', () => { const f = makeFS(10, 4096); f.create('a', 5000); assertEqual(f.blocksOf('a').join(), '0,1'); });
        test('empty file still takes a block', () => { const f = makeFS(10, 4096); f.create('e', 0); assertEqual(f.freeBlocks(), 9); });
        test('fragmentation after a delete', () => { const f = makeFS(10, 4096); f.create('a.txt', 5000); f.create('b.jpg', 9000); f.create('c.doc', 4000); f.remove('b.jpg'); f.create('d.mov', 20000); assertEqual(f.blocksOf('d.mov').join(), '2,3,4,6,7'); assertEqual(f.fragments('d.mov'), 2); assertEqual(f.freeBlocks(), 2); });
        test('no space allocates nothing', () => { const f = makeFS(4, 1000); f.create('a', 3000); assertThrows(() => f.create('b', 2000)); assertEqual(f.freeBlocks(), 1); });
        test('duplicate name', () => { const f = makeFS(4, 1000); f.create('a', 10); assertThrows(() => f.create('a', 10)); });
        test('remove missing', () => assertThrows(() => makeFS(4, 1000).remove('zzz')));
      `,
      hint: 'Keep a boolean array of used blocks and a Map of name → block list. Collect the free blocks you need first, and only mark them used if you found enough.'
    }
  });
})();
