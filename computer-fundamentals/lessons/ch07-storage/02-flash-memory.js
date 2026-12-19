(function () {
  window.LESSONS.push({
    id: 'flash-memory',
    title: 'Inside Flash: Pages, Blocks and Wear',
    summary: 'How flash memory really works: floating-gate and charge-trap cells, SLC, MLC, TLC and QLC, why flash is read and written in pages but erased in whole blocks, the flash translation layer, wear levelling, TRIM and garbage collection, endurance ratings (TBW) and the SLC cache that makes a drive slow down on long writes.',
    sections: [
      {
        heading: 'A flash cell',
        html: `
          <p>A flash cell is a transistor (Chapter 3) with an extra, insulated layer that can trap electrons. Pushing electrons into it with a high voltage changes the voltage at which the transistor switches on. Reading means checking that threshold. Because the insulation holds the charge, the data stays for years without power.</p>
          <p>Modern chips stack cells in layers, a design called <b>3D NAND</b>, with 200 or more layers on top of each other, which is how a fingernail-sized chip holds a terabyte.</p>`
      },
      {
        heading: 'SLC, MLC, TLC and QLC',
        html: `
          <p>A cell can store more than one bit if the controller can tell several charge levels apart:</p>
          <table class="tbl">
            <tr><th>Type</th><th>Bits per cell</th><th>Charge levels</th><th>Trade-off</th></tr>
            <tr><td>SLC</td><td>1</td><td>2</td><td>Fastest, most durable, most expensive</td></tr>
            <tr><td>MLC</td><td>2</td><td>4</td><td></td></tr>
            <tr><td><b>TLC</b></td><td>3</td><td>8</td><td>Most common in today's SSDs</td></tr>
            <tr><td>QLC</td><td>4</td><td>16</td><td>Cheapest per TB, slower to write, wears out sooner</td></tr>
          </table>
          <p>More levels squeezed into the same voltage range means smaller margins between them, so writing takes more care (slower) and the cell tolerates fewer write cycles before the levels blur.</p>`
      },
      {
        heading: 'Pages, blocks and erase',
        html: `
          <p>Flash has an awkward rule: it is <b>read and written in pages</b> (typically 16 KB) but can only be <b>erased in blocks</b> (hundreds of pages, several megabytes). And a page cannot be overwritten; it must be erased first.</p>
          <p>So an SSD never edits data in place. When you change a file, the controller writes the new version to a fresh, empty page and marks the old page as <b>stale</b>. Later, <b>garbage collection</b> picks a block full of stale pages, copies its few still-valid pages elsewhere, and erases the whole block so it can be reused.</p>
          <p>The <b>flash translation layer</b> (FTL) inside the controller keeps a map from the addresses the operating system thinks it is using ("logical block 1000") to wherever the data really is in flash right now. It is the same idea as virtual memory (Chapter 6).</p>`
      },
      {
        heading: 'Wear, TRIM and endurance',
        html: `
          <p>Every erase slightly damages the cell's insulation. A TLC cell lasts roughly a few thousand program/erase cycles; QLC fewer. To spread the damage, the controller does <b>wear levelling</b>: it deliberately rotates writes across all blocks, even moving rarely changed data so its blocks get a turn.</p>
          <p><b>TRIM</b> is a command the OS sends when you delete a file, telling the SSD which pages no longer hold useful data, so garbage collection need not copy them. All modern OSes do this automatically.</p>
          <p>Drives are rated in <b>TBW</b> (terabytes written): a 1 TB consumer drive is typically rated for about 600 TBW, which is 150 GB written every day for over ten years. For normal use, an SSD's flash wears out far later than people fear. Drives also keep spare blocks (<b>over-provisioning</b>) to replace worn ones.</p>`
      },
      {
        heading: 'The SLC cache',
        html: `
          <p>Writing TLC or QLC carefully is slow, so most drives treat part of their free space as fast SLC (one bit per cell) and write incoming data there first, moving it to TLC/QLC later when idle. Until the cache fills, writes are very fast. Copy a huge file, and once the cache is full the speed can drop sharply, on QLC drives sometimes below a hard disk's. The fuller the drive, the smaller the cache, which is one reason to keep some space free.</p>`
      }
    ],
    mistakes: [
      'Thinking an SSD overwrites data in place: it writes to fresh pages and erases whole blocks later.',
      'Worrying that normal use will quickly wear out an SSD: ratings like 600 TBW last a decade or more.',
      'Trusting the box speed for huge copies: once the SLC cache fills, writes slow down.',
      'Thinking deleting a file instantly erases it from flash: TRIM marks it; erasure happens during garbage collection.'
    ],
    recap: [
      'Flash cells trap charge; 3D NAND stacks hundreds of layers.',
      'SLC/MLC/TLC/QLC store 1 to 4 bits per cell: cheaper and denser, but slower and less durable.',
      'Flash is written in pages but erased in blocks; the FTL remaps addresses and garbage collection reclaims stale pages.',
      'Wear levelling, TRIM and spare blocks keep a drive healthy; endurance is rated in TBW.',
      'An SLC cache makes writes fast until it fills.'
    ],
    exercises: [
      {
        id: 'flash-est',
        kind: 'estimate',
        title: 'How long will it last?',
        instructions: '<p>A drive is rated for 600 TBW. You write about 40 GB a day. Roughly how many <b>years</b> until you reach the rating?</p>',
        answer: 41,
        range: [38, 44],
        unit: 'years',
        steps: '600 TB = 600,000 GB. 600,000 ÷ 40 = 15,000 days ≈ <b>41 years</b>.',
        hint: '1 TB = 1000 GB; days ÷ 365 = years.'
      },
      {
        id: 'flash-order',
        kind: 'scenario',
        type: 'order',
        title: 'Editing a file on an SSD',
        instructions: '<p>You save a change to a document. Put what happens inside the SSD in order.</p>',
        items: ['The controller writes the new data to an empty page', 'The FTL map is updated to point at the new page', 'The old page is marked stale', 'Later, garbage collection copies valid pages out of a mostly stale block', 'The whole block is erased and becomes free'],
        hint: 'Write new, remap, mark old, then clean up later.'
      },
      {
        id: 'flash-code',
        title: 'Bits per cell',
        instructions: `<p>Write <code>levels(bitsPerCell)</code> (charge levels needed = 2^bits) and <code>cellsNeeded(bytes, bitsPerCell)</code> (cells to store that many bytes, rounded up). Then <code>capacityGB(cells, bitsPerCell)</code>: bytes stored by that many cells, in GB (1e9), rounded to 1 decimal.</p>`,
        starter: `function levels(bitsPerCell) {
}

function cellsNeeded(bytes, bitsPerCell) {
}

function capacityGB(cells, bitsPerCell) {
}

console.log(levels(3), cellsNeeded(1000, 3), capacityGB(1e12, 4));`,
        solution: `function levels(bitsPerCell) {
  return 2 ** bitsPerCell;
}

function cellsNeeded(bytes, bitsPerCell) {
  return Math.ceil(bytes * 8 / bitsPerCell);
}

function capacityGB(cells, bitsPerCell) {
  return Math.round(cells * bitsPerCell / 8 / 1e9 * 10) / 10;
}

console.log(levels(3), cellsNeeded(1000, 3), capacityGB(1e12, 4));`,
        tests: `
          test('TLC has 8 levels', () => assertEqual(levels(3), 8));
          test('QLC has 16 levels', () => assertEqual(levels(4), 16));
          test('1000 bytes in TLC', () => assertEqual(cellsNeeded(1000, 3), 2667));
          test('a trillion QLC cells', () => assertEqual(capacityGB(1e12, 4), 500));
          test('same cells as SLC', () => assertEqual(capacityGB(1e12, 1), 125));
        `,
        hint: 'bytes × 8 bits, divided by bits per cell; round up with Math.ceil.'
      }
    ],
    quiz: [
      { q: 'What is most common in today\'s consumer SSDs?', options: ['TLC (3 bits per cell)', 'SLC', 'Magnetic cells', 'Floppy cells'], answer: 0, explain: 'A balance of cost and speed.' },
      { q: 'Flash can be erased only in…', options: ['Whole blocks', 'Single bits', 'Single bytes', 'Files'], answer: 0, explain: 'But written in pages.' },
      { q: 'What does the flash translation layer do?', options: ['Maps the OS\'s logical addresses to where data really is in flash', 'Translates file names', 'Encrypts the drive', 'Speeds up the CPU'], answer: 0, explain: 'Like virtual memory for flash.' },
      { q: 'TRIM tells the SSD…', options: ['Which pages no longer hold useful data', 'To shut down', 'To overclock', 'Which files to back up'], answer: 0, explain: 'Sent when files are deleted.' },
      { q: 'Wear levelling…', options: ['Spreads writes across all blocks so none wears out early', 'Makes the drive lighter', 'Deletes old files', 'Is a RAID level'], answer: 0, explain: 'Flash cells tolerate limited erases.' },
      { q: 'Why does a big copy slow down part-way on many SSDs?', options: ['The fast SLC cache filled up', 'The file got bigger', 'The CPU overheated', 'USB disconnected'], answer: 0, explain: 'Then it writes TLC/QLC directly.' }
    ],
    project: {
      id: 'flash-project',
      title: 'A tiny flash translation layer',
      instructions: `<p>Simulate an SSD with <code>blocks</code> blocks of <code>pagesPerBlock</code> pages. Write <code>makeSSD(blocks, pagesPerBlock)</code> returning:</p>
        <ul>
          <li><code>write(lba, data)</code>: write to the next free page (fill blocks in order: block 0 page 0, page 1, …). If the logical address was written before, mark its old page stale. Update the map. If no free page is left, run <code>gc()</code> first; if there is still none, throw an error containing <code>'full'</code>.</li>
          <li><code>read(lba)</code>: the data last written there, or <code>undefined</code>.</li>
          <li><code>gc()</code>: find the block with the most stale pages (at least one), copy its valid pages to free pages in <i>other</i> blocks (updating the map), then erase it (all its pages free) and add 1 to its erase count.</li>
          <li><code>stats()</code>: <code>{ free, stale, valid, erases }</code> (erases = array of erase counts per block).</li>
        </ul>`,
      starter: `function makeSSD(blocks, pagesPerBlock) {
}

const ssd = makeSSD(2, 4);
['a', 'b', 'c', 'd'].forEach((d, i) => ssd.write(i, d));
ssd.write(0, 'A'); ssd.write(1, 'B'); ssd.write(2, 'C');
console.log(ssd.read(0), ssd.stats());`,
      solution: `function makeSSD(blocks, pagesPerBlock) {
  // each page: { state: 'free' | 'valid' | 'stale', lba, data }
  const flash = Array.from({ length: blocks }, () => Array.from({ length: pagesPerBlock }, () => ({ state: 'free' })));
  const map = new Map();                       // lba -> [block, page]
  const erases = new Array(blocks).fill(0);
  function freePage(skip) {
    for (let b = 0; b < blocks; b++) {
      if (b === skip) continue;
      for (let p = 0; p < pagesPerBlock; p++) if (flash[b][p].state === 'free') return [b, p];
    }
    return null;
  }
  function put(lba, data, where) {
    const old = map.get(lba);
    if (old) flash[old[0]][old[1]].state = 'stale';
    flash[where[0]][where[1]] = { state: 'valid', lba, data };
    map.set(lba, where);
  }
  const ssd = {
    write(lba, data) {
      let where = freePage(-1);
      if (!where) { ssd.gc(); where = freePage(-1); }
      if (!where) throw new Error('SSD full');
      put(lba, data, where);
    },
    read(lba) {
      const w = map.get(lba);
      return w ? flash[w[0]][w[1]].data : undefined;
    },
    gc() {
      let best = -1, most = 0;
      flash.forEach((blk, b) => { const n = blk.filter((pg) => pg.state === 'stale').length; if (n > most) { most = n; best = b; } });
      if (best < 0) return;
      for (const pg of flash[best]) {
        if (pg.state !== 'valid') continue;
        const where = freePage(best);
        if (!where) throw new Error('SSD full');
        put(pg.lba, pg.data, where);
      }
      flash[best] = Array.from({ length: pagesPerBlock }, () => ({ state: 'free' }));
      erases[best]++;
    },
    stats() {
      const all = flash.flat();
      const count = (s) => all.filter((pg) => pg.state === s).length;
      return { free: count('free'), stale: count('stale'), valid: count('valid'), erases: erases.slice() };
    }
  };
  return ssd;
}

const ssd = makeSSD(2, 4);
['a', 'b', 'c', 'd'].forEach((d, i) => ssd.write(i, d));
ssd.write(0, 'A'); ssd.write(1, 'B'); ssd.write(2, 'C');
console.log(ssd.read(0), ssd.stats());`,
      tests: `
        test('read back', () => { const s = makeSSD(2, 4); s.write(5, 'x'); assertEqual(s.read(5), 'x'); assertEqual(s.read(6), undefined); });
        test('overwrite goes to a new page', () => { const s = makeSSD(2, 4); s.write(0, 'a'); s.write(0, 'b'); assertEqual(s.read(0), 'b'); const st = s.stats(); assertEqual(st.stale, 1); assertEqual(st.valid, 1); });
        test('example stats', () => { const s = makeSSD(2, 4); ['a', 'b', 'c', 'd'].forEach((d, i) => s.write(i, d)); s.write(0, 'A'); s.write(1, 'B'); s.write(2, 'C'); assertEqual(JSON.stringify(s.stats()), JSON.stringify({ free: 1, stale: 3, valid: 4, erases: [0, 0] })); });
        test('gc frees a block', () => { const s = makeSSD(2, 4); ['a', 'b', 'c', 'd'].forEach((d, i) => s.write(i, d)); s.write(0, 'A'); s.write(1, 'B'); s.write(2, 'C'); s.write(3, 'D'); s.write(0, 'AA'); assertEqual(s.read(0), 'AA'); assertEqual(s.read(3), 'D'); assertEqual(s.stats().erases.join(), '1,0'); });
        test('full drive throws', () => { const s = makeSSD(1, 2); s.write(0, 'a'); s.write(1, 'b'); assertThrows(() => s.write(2, 'c')); });
      `,
      hint: 'Store each page as { state, lba, data } and keep a Map from lba to [block, page]. gc picks the block with the most stale pages, moves its valid pages with the same put() helper, then replaces it with fresh free pages.'
    }
  });
})();
