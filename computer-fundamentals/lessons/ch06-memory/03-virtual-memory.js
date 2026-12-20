(function () {
  window.LESSONS.push({
    id: 'virtual-memory',
    title: 'Virtual Memory and Paging',
    summary: 'How every program gets its own private view of memory: virtual and physical addresses, pages and frames, the page table and the MMU that translates every address, the TLB that makes it fast, page faults, and why this design keeps programs isolated, saves memory and lets a computer pretend it has more RAM than it does.',
    sections: [
      {
        heading: 'The problem virtual memory solves',
        html: `
          <p>Dozens of programs share the same RAM. Without help, they would face three problems:</p>
          <ul>
            <li><b>Safety:</b> a bug (or malware) in one program could read or overwrite another program's memory, or the operating system's.</li>
            <li><b>Fitting in:</b> each program would need to know which addresses are free and avoid the others.</li>
            <li><b>Size:</b> all programs together may want more memory than the RAM installed.</li>
          </ul>
          <p>The solution, used by every modern OS, is <b>virtual memory</b>: each process gets its own private, imaginary address space. The addresses a program uses are <b>virtual addresses</b>; the hardware translates them into <b>physical addresses</b> in real RAM, behind the program's back.</p>`
      },
      {
        heading: 'Pages and frames',
        html: `
          <p>Translating every single byte separately would be impossible, so memory is divided into fixed-size blocks:</p>
          <ul>
            <li>The virtual address space is cut into <b>pages</b>, typically <b>4 KB</b> (x86 and most Linux and Windows systems) or <b>16 KB</b> (Apple Silicon Macs, iPhones).</li>
            <li>Physical RAM is cut into <b>frames</b> of the same size.</li>
          </ul>
          <p>Any page can be placed in any frame. A virtual address splits into a <b>page number</b> and an <b>offset</b> inside the page; only the page number is translated, and the offset is kept:</p>
          <pre class="code-block">virtual address 0x3A7C (4 KB pages)
page number = 0x3A7C ÷ 4096 = 3      offset = 0x3A7C mod 4096 = 0xA7C
page 3 → frame 9                      physical = 9 × 4096 + 0xA7C = 0x9A7C</pre>`
      },
      {
        heading: 'The page table, the MMU and the TLB',
        html: `
          <p>The OS keeps a <b>page table</b> for each process: a list saying which frame holds each page, plus permission bits (readable, writable, executable, user or kernel only). The <b>MMU</b> (memory management unit), part of the CPU, looks up every memory access in that table.</p>
          <p>Looking up a table in RAM on every access would double the cost of memory, so the MMU keeps a small cache of recent translations: the <b>TLB</b> (translation lookaside buffer). It hits the vast majority of the time, which is why virtual memory costs almost nothing in practice.</p>
          <p>When the OS switches from one process to another (Chapter 10), it switches to that process's page table. The same virtual address, say <code>0x400000</code>, can mean completely different physical memory in two processes, and neither can see the other's.</p>`,
        examples: [
          {
            code: `const PAGE = 4096;
const pageTable = { 0: 5, 1: 2, 3: 9 };          // page → frame (page 2 is not in RAM)

function translate(vaddr) {
  const page = Math.floor(vaddr / PAGE), offset = vaddr % PAGE;
  if (!(page in pageTable)) return 'page fault at page ' + page;
  return '0x' + (pageTable[page] * PAGE + offset).toString(16);
}
for (const v of [0x0010, 0x1234, 0x3A7C, 0x2000]) console.log('0x' + v.toString(16), '→', translate(v));`
          }
        ]
      },
      {
        heading: 'Page faults',
        html: `
          <p>If the page table says a page is <b>not in RAM</b>, the MMU raises a <b>page fault</b>, and the OS takes over. Page faults are normal and happen constantly:</p>
          <ul>
            <li><b>Lazy loading:</b> when you launch an app, the OS maps its file but loads pages from storage only when they are first touched. Unused features never take up RAM.</li>
            <li><b>Fresh memory:</b> a program asks for 1 GB, but frames are only handed out page by page as it actually writes to them.</li>
            <li><b>Swapped-out pages:</b> the page was moved to storage to make room (next lesson) and must be read back.</li>
          </ul>
          <p>Only an access the program is not allowed to make (a page that does not exist for it, or writing to read-only code) is a real error. The OS then stops the program with a <b>segmentation fault</b> or "access violation" crash, instead of letting it damage anything else.</p>`
      },
      {
        heading: 'Bonus tricks',
        html: `
          <ul>
            <li><b>Shared libraries:</b> ten programs using the same system library map the same physical frames, so it sits in RAM only once.</li>
            <li><b>Copy-on-write:</b> when a process is duplicated, both copies share frames until one of them writes, and only then is a private copy made.</li>
            <li><b>Memory-mapped files:</b> a file can be mapped into the address space and read like an array; the OS pages it in on demand.</li>
            <li><b>Security:</b> marking data pages non-executable, and placing code at random addresses (ASLR), make many attacks much harder (Chapter 16).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Thinking the addresses a program uses are real RAM locations: they are virtual, translated by the MMU.',
      'Thinking a page fault is an error: most are normal; only invalid accesses crash the program.',
      'Thinking virtual memory just means "swap": it is the whole system of private address spaces; swap is one use of it.',
      'Assuming every page is 4 KB: Apple Silicon uses 16 KB, and large pages of 2 MB or more exist too.'
    ],
    recap: [
      'Each process has its own virtual address space; the MMU translates to physical addresses.',
      'Memory is divided into pages (virtual) and frames (physical), typically 4 or 16 KB.',
      'Page tables hold page-to-frame mappings and permissions; the TLB caches recent translations.',
      'Page faults load pages on demand; invalid accesses become crashes such as segmentation faults.',
      'Virtual memory gives isolation, shared libraries, copy-on-write, memory-mapped files and swap.'
    ],
    exercises: [
      {
        id: 'vm-est',
        kind: 'estimate',
        title: 'Which page?',
        instructions: '<p>With 4 KB (4096-byte) pages, which <b>page number</b> holds virtual address 20,000?</p>',
        answer: 4,
        range: [4, 4],
        unit: '',
        steps: '20,000 ÷ 4096 = 4.88…, rounded down: <b>page 4</b> (offset 20,000 − 16,384 = 3,616).',
        hint: 'Divide by the page size and round down.'
      },
      {
        id: 'vm-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Normal or a crash?',
        instructions: '<p>Each event causes a page fault. Is it a normal part of running, or an error that stops the program?</p>',
        buckets: ['Normal page fault', 'Crash (invalid access)'],
        items: [
          { text: 'The first time an app touches a page of its own code', bucket: 'Normal page fault', why: 'Lazy loading from storage.' },
          { text: 'A program writes to memory it just asked for', bucket: 'Normal page fault', why: 'A frame is handed out on first write.' },
          { text: 'A program follows a null pointer to address 0', bucket: 'Crash (invalid access)', why: 'Page 0 is deliberately left unmapped.' },
          { text: 'A program reads a page that was swapped out', bucket: 'Normal page fault', why: 'The OS reads it back from storage.' },
          { text: 'A program tries to write over its own read-only code', bucket: 'Crash (invalid access)', why: 'Permission bits forbid it.' },
          { text: 'A program reads another process\'s memory', bucket: 'Crash (invalid access)', why: 'Not in its page table at all.' }
        ],
        hint: 'Is the access allowed, just not loaded yet?'
      },
      {
        id: 'vm-code',
        title: 'Translate an address',
        instructions: `<p>Write <code>translate(vaddr, pageTable, pageSize = 4096)</code>. <code>pageTable</code> maps page numbers to <code>{ frame, write }</code>. Return the physical address, or throw an error containing <code>'page fault'</code> if the page is not present.</p>
          <p>Then write <code>write(vaddr, pageTable, pageSize = 4096)</code> that translates like <code>translate</code>, but throws an error containing <code>'protection'</code> if the page's <code>write</code> flag is false.</p>`,
        starter: `function translate(vaddr, pageTable, pageSize = 4096) {
}

function write(vaddr, pageTable, pageSize = 4096) {
}

const pt = { 0: { frame: 5, write: false }, 1: { frame: 2, write: true }, 3: { frame: 9, write: true } };
console.log(translate(0x3A7C, pt).toString(16));`,
        solution: `function translate(vaddr, pageTable, pageSize = 4096) {
  const page = Math.floor(vaddr / pageSize), offset = vaddr % pageSize;
  const entry = pageTable[page];
  if (!entry) throw new Error('page fault at page ' + page);
  return entry.frame * pageSize + offset;
}

function write(vaddr, pageTable, pageSize = 4096) {
  const phys = translate(vaddr, pageTable, pageSize);
  if (!pageTable[Math.floor(vaddr / pageSize)].write) throw new Error('protection fault: page is read-only');
  return phys;
}

const pt = { 0: { frame: 5, write: false }, 1: { frame: 2, write: true }, 3: { frame: 9, write: true } };
console.log(translate(0x3A7C, pt).toString(16));`,
        tests: `
          const pt = { 0: { frame: 5, write: false }, 1: { frame: 2, write: true }, 3: { frame: 9, write: true } };
          test('0x3A7C → 0x9A7C', () => assertEqual(translate(0x3A7C, pt), 0x9A7C));
          test('offset kept', () => assertEqual(translate(0x0010, pt), 5 * 4096 + 16));
          test('missing page faults', () => assertThrows(() => translate(0x2000, pt)));
          test('16 KB pages', () => assertEqual(translate(20000, { 1: { frame: 3, write: true } }, 16384), 3 * 16384 + 3616));
          test('write allowed', () => assertEqual(write(0x1004, pt), 0x2004));
          test('write to read-only page', () => { let msg = ''; try { write(0x10, pt); } catch (e) { msg = e.message; } assert(msg.includes('protection')); });
        `,
        hint: 'page = Math.floor(vaddr / pageSize), offset = vaddr % pageSize; physical = frame × pageSize + offset.'
      }
    ],
    quiz: [
      { q: 'What does the MMU do?', options: ['Translates virtual addresses to physical addresses', 'Manages the monitor', 'Mines cryptocurrency', 'Measures memory temperature'], answer: 0, explain: 'On every memory access.' },
      { q: 'A typical page size on an x86 PC is…', options: ['4 KB', '64 bytes', '1 MB', '4 GB'], answer: 0, explain: 'Apple Silicon uses 16 KB.' },
      { q: 'The TLB is…', options: ['A cache of recent address translations', 'A type of SSD', 'The page table itself', 'A network protocol'], answer: 0, explain: 'It makes translation almost free.' },
      { q: 'Why can\'t one program read another\'s memory?', options: ['Each has its own page table; the other\'s frames are not mapped', 'Programs are encrypted', 'RAM is split into equal parts', 'The CPU forbids reading'], answer: 0, explain: 'Isolation through virtual memory.' },
      { q: 'A page fault on first touch of an app\'s code means…', options: ['The OS loads that page from storage: normal', 'The app has crashed', 'The RAM is broken', 'A virus is present'], answer: 0, explain: 'Lazy loading.' },
      { q: 'Shared libraries save RAM because…', options: ['Many processes map the same physical frames', 'They are compressed', 'They live in the GPU', 'They are deleted after use'], answer: 0, explain: 'One copy, many mappings.' }
    ],
    project: {
      id: 'vm-project',
      title: 'An MMU with a TLB',
      instructions: `<p>Write <code>makeMMU(pageTable, tlbSize, pageSize = 4096)</code> returning an object with:</p>
        <ul>
          <li><code>access(vaddr)</code>: translate and return the physical address. First look in the TLB (a map of page → frame). On a TLB miss, look in <code>pageTable</code> (page → frame number) and add the entry to the TLB; if the TLB already holds <code>tlbSize</code> entries, evict the <b>oldest added</b> one (first in, first out). If the page is not in the page table, throw an error containing <code>'page fault'</code> (and do not count it as a TLB miss).</li>
          <li><code>stats()</code>: <code>{ tlbHits, tlbMisses }</code>.</li>
        </ul>`,
      starter: `function makeMMU(pageTable, tlbSize, pageSize = 4096) {
}

const mmu = makeMMU({ 0: 5, 1: 2, 2: 7, 3: 9 }, 2);
console.log([0x10, 0x20, 0x1010, 0x2010, 0x30].map((a) => mmu.access(a).toString(16)), mmu.stats());`,
      solution: `function makeMMU(pageTable, tlbSize, pageSize = 4096) {
  const tlb = new Map();               // Map keeps insertion order: the first key is the oldest
  let tlbHits = 0, tlbMisses = 0;
  return {
    access(vaddr) {
      const page = Math.floor(vaddr / pageSize), offset = vaddr % pageSize;
      let frame;
      if (tlb.has(page)) {
        frame = tlb.get(page);
        tlbHits++;
      } else {
        if (!(page in pageTable)) throw new Error('page fault at page ' + page);
        frame = pageTable[page];
        tlbMisses++;
        if (tlb.size >= tlbSize) tlb.delete(tlb.keys().next().value);
        tlb.set(page, frame);
      }
      return frame * pageSize + offset;
    },
    stats() {
      return { tlbHits, tlbMisses };
    }
  };
}

const mmu = makeMMU({ 0: 5, 1: 2, 2: 7, 3: 9 }, 2);
console.log([0x10, 0x20, 0x1010, 0x2010, 0x30].map((a) => mmu.access(a).toString(16)), mmu.stats());`,
      tests: `
        test('translations', () => { const m = makeMMU({ 0: 5, 1: 2, 2: 7, 3: 9 }, 2); assertEqual([0x10, 0x1010, 0x2010].map((a) => m.access(a)).join(), [5 * 4096 + 16, 2 * 4096 + 16, 7 * 4096 + 16].join()); });
        test('hits and misses with FIFO eviction', () => { const m = makeMMU({ 0: 5, 1: 2, 2: 7, 3: 9 }, 2); [0x10, 0x20, 0x1010, 0x2010, 0x30].forEach((a) => m.access(a)); const s = m.stats(); assertEqual(s.tlbHits, 1); assertEqual(s.tlbMisses, 4); });
        test('repeated page hits', () => { const m = makeMMU({ 0: 1 }, 4); for (let i = 0; i < 10; i++) m.access(i * 100); assertEqual(m.stats().tlbHits, 9); });
        test('page fault', () => { const m = makeMMU({ 0: 1 }, 2); assertThrows(() => m.access(0x5000)); assertEqual(m.stats().tlbMisses, 0); });
      `,
      hint: 'A Map remembers insertion order, so tlb.keys().next().value is the oldest page. Check the TLB first, then the page table.'
    }
  });
})();
