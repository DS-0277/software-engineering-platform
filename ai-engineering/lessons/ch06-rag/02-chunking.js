(function () {
  window.LESSONS.push({
    id: 'chunking',
    title: 'Ingestion and Chunking',
    summary: 'Turning messy source documents into clean, searchable passages: the ingestion pipeline, the main chunking strategies and their trade-offs, choosing a chunk size, giving each chunk the context it lost when it was cut out, special cases like tables and PDFs, and keeping updates cheap.',
    sections: [
      {
        heading: 'The ingestion pipeline',
        html: `
          <p>Ingestion turns sources into index records. Each step can quietly ruin retrieval:</p>
          <ol>
            <li><b>Load</b>: pull from the help centre, wiki, PDFs, tickets, a database. Record where each came from.</li>
            <li><b>Parse</b>: extract the real text. HTML has menus and cookie banners; PDFs have headers, footers, page numbers and two-column layouts that come out jumbled.</li>
            <li><b>Clean</b>: remove boilerplate and duplicates, fix encoding, keep the headings.</li>
            <li><b>Chunk</b>: split into passages small enough to embed and to fit several in a prompt.</li>
            <li><b>Enrich</b>: add metadata (source, title, section, date, language, permissions).</li>
            <li><b>Embed and store</b>: with the model version and a content hash (Lesson 5.4).</li>
          </ol>
          <p>Always <b>read a sample of the final chunks</b> with your own eyes. Most teams who do this find a surprise: a cookie banner in every chunk, a table turned to soup, or half a sentence at the start of each piece.</p>`
      },
      {
        heading: 'Chunking strategies',
        html: `
          <table class="tbl">
            <tr><th>Strategy</th><th>How it splits</th><th>Good for</th><th>Watch out for</th></tr>
            <tr><td><b>Fixed size</b></td><td>Every N tokens or words, with an overlap of M</td><td>Quick start, uniform text</td><td>Cuts sentences and ideas in half</td></tr>
            <tr><td><b>Recursive</b></td><td>Try paragraphs; if too big, sentences; if still too big, words</td><td>Most prose; a strong default</td><td>Still blind to headings</td></tr>
            <tr><td><b>Structure-aware</b></td><td>Along headings, list items, sections, functions in code</td><td>Help centres, docs, manuals, code</td><td>Very long or very short sections need merging or splitting</td></tr>
            <tr><td><b>Semantic</b></td><td>Start a new chunk where the meaning shifts (embedding similarity between sentences drops)</td><td>Long, unstructured text such as transcripts</td><td>Slower; gains are often small</td></tr>
          </table>
          <p><b>Overlap</b> repeats the last part of one chunk at the start of the next, so an idea cut at a boundary still appears whole in one of them. 10 to 20% is common. Try the strategies in the widget on a real help article.</p>`
      },
      {
        heading: 'How big should a chunk be?',
        html: `
          <p>There is no universal right size, only a trade-off:</p>
          <ul>
            <li><b>Small chunks</b> (around 100 to 200 tokens) give precise matches, but each one may lack the context to answer: "This applies within 30 days" (what does?).</li>
            <li><b>Large chunks</b> (around 800 to 1,500 tokens) keep context, but blur the vector (one vector for five topics), cost more prompt space, and push more irrelevant text into the answer.</li>
          </ul>
          <p>A common starting point is <b>about 300 to 500 tokens with 10 to 20% overlap</b>. Then measure: build a small test set (Lesson 6.6), try two or three sizes, and keep the one with the best recall and answer quality. A useful trick is <b>small-to-big</b>: search over small chunks for precision, then hand the model the larger section around the match (Lesson 6.3).</p>`,
        tip: 'Match chunks to how people ask. If questions are about single facts, chunks can be small. If they ask "explain the whole process", larger chunks or section-level retrieval work better.'
      },
      {
        heading: 'Give every chunk its context back',
        html: `
          <p>A chunk cut out of a document loses everything around it: the title, the section heading, which product it is about. <i>"You have 45 days"</i> means nothing until you know it is the Ireland returns policy.</p>
          <ul>
            <li><b>Heading path</b>: prepend "Returns in Ireland › Time limits:" to the chunk text before embedding. Cheap and very effective for structured documents.</li>
            <li><b>Contextual retrieval</b>: use a model to write a one- or two-sentence summary of where the chunk sits in its document, and prepend that. It costs one model call per chunk at ingestion (prompt caching makes this cheap) and has been reported to cut retrieval failures substantially.</li>
            <li><b>Metadata</b>: keep title, section and source as fields too, for filtering and for showing citations.</li>
          </ul>`
      },
      {
        heading: 'Worked example: one missing heading',
        html: `
          <p>Here is the same chunk indexed twice: once as it was cut, and once with its heading path in front. Run it and compare the scores. On its own, the chunk talks about days and arrival, so it looks like a delivery article.</p>`,
        examples: [
          {
            code: `const others = AI.docs.filter((d) => d.id !== 'RET-05').map((d) => ({ id: d.id, text: d.text }));
const bare = { id: 'CHUNK', text: 'You have 45 days from the day it arrives.' };
const withPath = { id: 'CHUNK', text: 'Returns in Ireland › Sending items back: ' + bare.text };

const question = 'How long do I have to return an item in Ireland?';
for (const [name, chunk] of [['As it was cut', bare], ['With its heading path', withPath]]) {
  const ranked = AI.vectorSearch([chunk, ...others], question);
  const place = ranked.findIndex((r) => r.id === 'CHUNK') + 1;
  console.log(name + ': place ' + place + ' of ' + ranked.length + ', score ' + ranked[place - 1].score);
}`
          }
        ]
      },
      {
        heading: 'Tables, code, PDFs, and updates',
        html: `
          <ul>
            <li><b>Tables</b>: never split a row from its header. Turn each row into a sentence ("Plan: Pro. Price: £12. Seats: 5.") or keep small tables whole as one chunk.</li>
            <li><b>Code</b>: split along functions and classes, and include the file path and signature.</li>
            <li><b>Laws, contracts and rules</b>: one article or clause per chunk, with its number, title and dates. Note which other articles it mentions. Lesson 6.7 does this with three Acts.</li>
            <li><b>PDFs and scans</b>: use a layout-aware parser or OCR; check reading order on two-column pages. Chapter 12 covers documents and OCR.</li>
            <li><b>Duplicates</b>: the same paragraph on 40 pages crowds out everything else in search. Deduplicate by hash.</li>
            <li><b>Updates</b>: give chunks stable ids (<code>source#n</code>), store a content hash, and on re-ingestion only re-embed chunks whose hash changed. Delete chunks whose source disappeared.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Never reading the chunks that actually ended up in the index.',
      'Fixed-size chunks with no overlap, cutting answers in half.',
      'Chunks without their heading or title, so "it" and "this" mean nothing.',
      'Splitting a table row away from its header.',
      'Re-embedding the whole corpus every night instead of only changed chunks.'
    ],
    recap: [
      'Ingestion is load, parse, clean, chunk, enrich, embed and store; each step can break retrieval.',
      'Recursive and structure-aware chunking are strong defaults; overlap keeps boundary ideas whole.',
      'Start around 300 to 500 tokens with 10 to 20% overlap, then measure two or three sizes.',
      'Prepend the heading path or a short contextual summary so each chunk stands alone.',
      'Handle tables, code and PDFs specially; use stable ids and hashes for cheap updates.'
    ],
    exercises: [
      {
        id: 'ck-size',
        kind: 'estimate',
        title: 'How many chunks?',
        instructions: '<p>A manual is <b>300,000</b> tokens long. You cut it into <b>500-token</b> chunks with a <b>100-token</b> overlap (each chunk starts 400 tokens after the previous one). About how many chunks do you get?</p>',
        answer: 750,
        range: [745, 755],
        unit: 'chunks',
        steps: 'Each chunk moves the start forward by 500 − 100 = 400 tokens. 300,000 ÷ 400 = <b>750</b> chunks. The overlap adds 25% more chunks than no overlap (600).',
        hint: 'Divide by the step, not the chunk size.'
      },
      {
        id: 'ck-pick',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick a strategy',
        instructions: '<p>Which chunking strategy fits each source best?</p>',
        buckets: ['Structure-aware', 'Recursive', 'Semantic'],
        items: [
          { text: 'A help centre where every article has clear headings', bucket: 'Structure-aware', why: 'Headings mark the natural units.' },
          { text: 'A Python codebase', bucket: 'Structure-aware', why: 'Split by function and class.' },
          { text: 'Plain-text emails of varying length', bucket: 'Recursive', why: 'Paragraphs, then sentences, as needed.' },
          { text: 'Blog posts with few headings', bucket: 'Recursive', why: 'A good general default.' },
          { text: 'Two-hour meeting transcripts with no structure', bucket: 'Semantic', why: 'Topic shifts are the only boundaries.' }
        ],
        hint: 'Use the document\'s own structure when it has one.'
      },
      {
        id: 'ck-split',
        title: 'Fixed-size chunks with overlap',
        instructions: `<p>Write <code>chunkWords(text, size, overlap)</code>. Split the text into words on whitespace (ignore empty strings). Return an array of chunk strings (words joined by single spaces). Each chunk has at most <code>size</code> words; each new chunk starts <code>size - overlap</code> words after the previous start. Stop once a chunk reaches the last word. Throw an <code>Error</code> if <code>overlap &gt;= size</code> or <code>size &lt; 1</code>. Empty text gives <code>[]</code>.</p>`,
        starter: `function chunkWords(text, size, overlap) {
}

console.log(chunkWords('one two three four five six seven', 3, 1));`,
        solution: `function chunkWords(text, size, overlap) {
  if (size < 1 || overlap >= size) throw new Error('need size >= 1 and overlap < size');
  const words = String(text).split(/\\s+/).filter(Boolean);
  const out = [];
  for (let start = 0; start < words.length; start += size - overlap) {
    out.push(words.slice(start, start + size).join(' '));
    if (start + size >= words.length) break;
  }
  return out;
}

console.log(chunkWords('one two three four five six seven', 3, 1));`,
        tests: `
          test('overlapping chunks', () => assertEqual(chunkWords('one two three four five six seven', 3, 1), ['one two three', 'three four five', 'five six seven']));
          test('no overlap', () => assertEqual(chunkWords('a b c d e', 2, 0), ['a b', 'c d', 'e']));
          test('stops at the end without a tiny tail', () => assertEqual(chunkWords('a b c d', 3, 1), ['a b c', 'c d']));
          test('text shorter than size', () => assertEqual(chunkWords('  hello   world ', 5, 2), ['hello world']));
          test('empty text', () => assertEqual(chunkWords('   ', 5, 1), []));
          test('bad overlap throws', () => { assertThrows(() => chunkWords('a b', 2, 2)); assertThrows(() => chunkWords('a b', 0, 0)); });
        `,
        hint: 'Loop start from 0 by (size - overlap); break once start + size reaches the end.'
      }
    ],
    quiz: [
      { q: 'Why add overlap between chunks?', options: ['So an idea cut at a boundary appears whole in one chunk', 'To save storage', 'To speed up embedding', 'It is required by HNSW'], answer: 0, explain: 'It costs a few more chunks and saves split answers.' },
      { q: 'A downside of very large chunks is…', options: ['One vector blurs several topics and wastes prompt space', 'They cannot be embedded', 'They are too precise', 'They break citations'], answer: 0, explain: 'Precision drops and cost rises.' },
      { q: 'A downside of very small chunks is…', options: ['They may lack the context needed to answer', 'They are too slow', 'They cost more to store per word', 'They cannot overlap'], answer: 0, explain: '"This applies within 30 days" — what does?' },
      { q: 'What is contextual retrieval?', options: ['Prepending a short summary of the chunk\'s place in its document before embedding', 'Retrieving the whole corpus', 'A kind of index', 'Rerank by date'], answer: 0, explain: 'It restores context the chunk lost.' },
      { q: 'How should a pricing table be chunked?', options: ['Keep rows with their headers, e.g. one sentence per row', 'Split every 50 tokens', 'Drop it', 'Embed only the header'], answer: 0, explain: 'A row without its header is just numbers.' },
      { q: 'What makes nightly re-ingestion cheap?', options: ['Stable ids and content hashes, re-embedding only changed chunks', 'A bigger GPU', 'Deleting the index first', 'Smaller vectors'], answer: 0, explain: 'Unchanged chunks are skipped.' }
    ],
    project: {
      id: 'ck-project',
      title: 'Heading-aware chunks',
      instructions: `<p>Write <code>chunkDocument(doc, { maxWords = 60 })</code>. <code>doc</code> is <code>{ id, title, body }</code>, where <code>body</code> uses Markdown: lines starting <code>## </code> are section headings, and paragraphs are separated by blank lines. Text before the first heading belongs to a section with heading <code>''</code>.</p>
        <ul>
          <li>Within each section, group consecutive paragraphs into one chunk while their total word count stays ≤ <code>maxWords</code>. A single paragraph longer than <code>maxWords</code> becomes several chunks of <code>maxWords</code> words (no overlap).</li>
          <li>Each chunk is <code>{ id, heading, text }</code>: id is <code>doc.id + '#' + n</code> counting from 0 across the document; text is <code>title + ' › ' + heading + ': '</code> followed by the paragraph words joined by single spaces (use <code>title + ': '</code> when the heading is empty).</li>
          <li>Skip sections with no text.</li>
        </ul>`,
      starter: `function chunkDocument(doc, { maxWords = 60 } = {}) {
}

const doc = { id: 'returns', title: 'Returns policy', body: 'We want you to love your furniture.\\n\\n## Time limits\\n\\nYou have 30 days.\\n\\nIn Ireland you have 45 days.\\n\\n## Exceptions\\n\\nMattresses with the seal removed cannot be returned.' };
console.log(chunkDocument(doc, { maxWords: 8 }));`,
      solution: `function chunkDocument(doc, { maxWords = 60 } = {}) {
  const sections = [];
  let current = { heading: '', paras: [] };
  for (const block of doc.body.split(/\\n\\s*\\n/)) {
    for (const line of block.split('\\n')) {
      if (line.startsWith('## ')) { sections.push(current); current = { heading: line.slice(3).trim(), paras: [] }; }
      else if (line.trim()) {
        if (current.open) current.paras[current.paras.length - 1] += ' ' + line.trim();
        else { current.paras.push(line.trim()); current.open = true; }
      }
    }
    current.open = false;
  }
  sections.push(current);
  const chunks = [];
  const emit = (heading, words) => chunks.push({
    id: doc.id + '#' + chunks.length,
    heading,
    text: (heading ? doc.title + ' › ' + heading + ': ' : doc.title + ': ') + words.join(' ')
  });
  for (const s of sections) {
    let group = [];
    for (const p of s.paras) {
      const words = p.split(/\\s+/).filter(Boolean);
      if (words.length > maxWords) {
        if (group.length) { emit(s.heading, group); group = []; }
        for (let i = 0; i < words.length; i += maxWords) emit(s.heading, words.slice(i, i + maxWords));
        continue;
      }
      if (group.length + words.length > maxWords) { emit(s.heading, group); group = []; }
      group = group.concat(words);
    }
    if (group.length) emit(s.heading, group);
  }
  return chunks;
}

const doc = { id: 'returns', title: 'Returns policy', body: 'We want you to love your furniture.\\n\\n## Time limits\\n\\nYou have 30 days.\\n\\nIn Ireland you have 45 days.\\n\\n## Exceptions\\n\\nMattresses with the seal removed cannot be returned.' };
console.log(chunkDocument(doc, { maxWords: 8 }));`,
      tests: `
        const doc = { id: 'returns', title: 'Returns policy', body: 'We want you to love your furniture.\\n\\n## Time limits\\n\\nYou have 30 days.\\n\\nIn Ireland you have 45 days.\\n\\n## Exceptions\\n\\nMattresses with the seal removed cannot be returned.' };
        test('one chunk per small section', () => assertEqual(chunkDocument(doc).map((c) => c.heading), ['', 'Time limits', 'Exceptions']));
        test('heading path is prepended', () => assertEqual(chunkDocument(doc)[1].text, 'Returns policy › Time limits: You have 30 days. In Ireland you have 45 days.'));
        test('no heading uses the title only', () => assertEqual(chunkDocument(doc)[0].text, 'Returns policy: We want you to love your furniture.'));
        test('ids count across the document', () => assertEqual(chunkDocument(doc).map((c) => c.id), ['returns#0', 'returns#1', 'returns#2']));
        test('paragraphs split into groups by maxWords', () => assertEqual(chunkDocument(doc, { maxWords: 8 }).filter((c) => c.heading === 'Time limits').map((c) => c.text), ['Returns policy › Time limits: You have 30 days.', 'Returns policy › Time limits: In Ireland you have 45 days.']));
        test('a long paragraph is cut', () => { const c = chunkDocument({ id: 'x', title: 'T', body: '## H\\n\\none two three four five' }, { maxWords: 2 }); assertEqual(c.map((x) => x.text), ['T › H: one two', 'T › H: three four', 'T › H: five']); });
        test('empty sections are skipped', () => assertEqual(chunkDocument({ id: 'y', title: 'T', body: '## Empty\\n\\n## Full\\n\\nHello there.' }).map((c) => c.heading), ['Full']));
      `,
      hint: 'First split into sections of paragraphs, then group paragraphs by word count.'
    }
  });
})();
